/**
 * Resolve the props a component inherits from a Radix primitive, so the docs
 * can list them instead of sending readers off to the Radix site.
 *
 * TypeDoc runs with `excludeExternals`, so its JSON only says *that* a props
 * type extends `@radix-ui/…`, not what's in it. This asks the TypeScript
 * checker for each exported component's actual props (the first parameter of
 * its call signature, which covers both `forwardRef` results and re-exported
 * Radix parts) and keeps the ones declared inside a `@radix-ui/*` package.
 * Props that come from React's DOM attribute sets (`className`, `onClick`, …)
 * are left out; they'd bury the few that matter under hundreds of rows.
 */

import { readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import ts from "typescript";

export type RadixProp = {
	name: string;
	type: string;
	optional: boolean;
	defaultValue: string;
	description: string;
	pkg: string;
};

const SRC_DIR = resolve("./src/components/unstyled");
const RADIX_PATH = /[\\/]node_modules[\\/](@radix-ui[\\/][^\\/]+)[\\/]/;
const REACT_TYPES_PATH = /[\\/]node_modules[\\/]@types[\\/]react[\\/]/;

let checker: ts.TypeChecker | undefined;
let program: ts.Program | undefined;

function load(): { program: ts.Program; checker: ts.TypeChecker } {
	if (program && checker) return { program, checker };
	const configPath = ts.findConfigFile(
		"./",
		ts.sys.fileExists,
		"tsconfig.json",
	);
	if (!configPath) throw new Error("tsconfig.json not found");
	const config = ts.getParsedCommandLineOfConfigFile(
		configPath,
		{},
		{
			...ts.sys,
			onUnRecoverableConfigFileDiagnostic: (d) => {
				throw new Error(ts.flattenDiagnosticMessageText(d.messageText, "\n"));
			},
		},
	);
	if (!config) throw new Error(`could not parse ${configPath}`);
	const roots = readdirSync(SRC_DIR)
		.filter((f) => /\.tsx?$/.test(f) && !/\.(test|stories)\.tsx?$/.test(f))
		.map((f) => join(SRC_DIR, f));
	// The repo builds with `strict: false`, under which the checker erases
	// `null` from every union — Progress's `value: number | null` would print
	// as `number`. This program only reads types, so turning the check on here
	// changes nothing but what the tables show.
	program = ts.createProgram(roots, {
		...config.options,
		strictNullChecks: true,
	});
	checker = program.getTypeChecker();
	return { program, checker };
}

/** The `@radix-ui/*` package a declaration lives in, if any. */
function radixPackageOf(decl: ts.Declaration): string | undefined {
	const match = RADIX_PATH.exec(decl.getSourceFile().fileName);
	return match?.[1].replace(/\\/g, "/");
}

/** One-line, table-safe text. */
function cell(text: string): string {
	return text
		.replace(/\s*\n\s*/g, " ")
		.replace(/\|/g, "\\|")
		.trim();
}

const VALUE_FLAGS =
	ts.TypeFlags.StringLiteral |
	ts.TypeFlags.NumberLiteral |
	ts.TypeFlags.BooleanLiteral |
	ts.TypeFlags.String |
	ts.TypeFlags.Number |
	ts.TypeFlags.Boolean |
	ts.TypeFlags.Null;

/** A built-in DOM/ES type (`Element`, `HTMLElement`, …), declared in TS's lib files. */
function isLibType(t: ts.Type): boolean {
	return (t.getSymbol()?.declarations ?? []).some((d) =>
		/[\\/]typescript[\\/]lib[\\/]lib\.[^\\/]+\.d\.ts$/.test(
			d.getSourceFile().fileName,
		),
	);
}

/**
 * A Radix-owned alias that is only a list of values or built-in types
 * (`Direction` = `"ltr" | "rtl"`, `Boundary` = `Element | null`), spelled out. Those names aren't exported by this package or
 * documented anywhere on its pages, so the name alone tells a reader nothing.
 * Anything richer (event types, object shapes) keeps its name — expanding it
 * would bury the cell.
 */
function radixValueAlias(
	t: ts.Type,
	c: ts.TypeChecker,
): { name: string; expansion: string } | undefined {
	const alias = t.aliasSymbol;
	if (!alias || !(alias.declarations ?? []).some(radixPackageOf)) return;
	const members = (t.isUnion() ? t.types : [t]).filter(
		(m) => !(m.flags & ts.TypeFlags.Undefined),
	);
	if (members.length === 0) return;
	if (!members.every((m) => m.flags & VALUE_FLAGS || isLibType(m))) return;
	return { name: alias.name, expansion: unionText(members, c) };
}

/**
 * `A | B | …`, printing a `true | false` pair as `boolean` and `null` last
 * (TypeScript sorts it first, which reads oddly in a table).
 */
function unionText(members: readonly ts.Type[], c: ts.TypeChecker): string {
	const parts: string[] = [];
	const ordered = [
		...members.filter((m) => !(m.flags & ts.TypeFlags.Null)),
		...members.filter((m) => m.flags & ts.TypeFlags.Null),
	];
	const texts = ordered.map((m) =>
		c.typeToString(m, undefined, ts.TypeFormatFlags.NoTruncation),
	);
	// Only a full `true | false` pair is `boolean`; a lone `true` (Radix's
	// `forceMount?: true`) stays `true`.
	const isBoolean = texts.includes("true") && texts.includes("false");
	for (const text of texts) {
		if (isBoolean && (text === "true" || text === "false")) {
			if (!parts.includes("boolean")) parts.push("boolean");
			continue;
		}
		parts.push(text);
	}
	return parts.join(" | ");
}

/** Every Radix value alias reachable from `t` (unions, function params/returns). */
function collectValueAliases(
	t: ts.Type,
	c: ts.TypeChecker,
	found: Map<string, string>,
	depth = 0,
): void {
	if (depth > 4) return;
	const alias = radixValueAlias(t, c);
	if (alias) found.set(alias.name, alias.expansion);
	if (t.isUnion()) {
		for (const m of t.types) collectValueAliases(m, c, found, depth + 1);
	}
	if (c.isArrayType(t)) {
		for (const el of c.getTypeArguments(t as ts.TypeReference)) {
			collectValueAliases(el, c, found, depth + 1);
		}
	}
	for (const sig of t.getCallSignatures()) {
		for (const p of sig.parameters) {
			const decl = p.valueDeclaration;
			if (decl) {
				collectValueAliases(
					c.getTypeOfSymbolAtLocation(p, decl),
					c,
					found,
					depth + 1,
				);
			}
		}
		collectValueAliases(sig.getReturnType(), c, found, depth + 1);
	}
}

/**
 * The type column, from the property's declared type rather than its
 * resolved one: the resolved type of an optional prop carries an extra
 * `| undefined` (the Required column already says that), and stripping it
 * from a flattened union loses alias names like `ReactNode`. Only
 * `undefined` is dropped — `null` stays, since Progress's
 * `value: number | null` means "indeterminate".
 */
function typeText(
	symbol: ts.Symbol,
	resolved: ts.Type,
	c: ts.TypeChecker,
): string {
	const print = (t: ts.Type) =>
		c.typeToString(t, undefined, ts.TypeFormatFlags.NoTruncation);

	// Props that come through `Omit`/`Pick` are mapped symbols with no
	// `valueDeclaration`; their original declaration is still in `declarations`.
	const decl = symbol.valueDeclaration ?? symbol.declarations?.[0];
	const node =
		decl &&
		(ts.isPropertySignature(decl) || ts.isPropertyDeclaration(decl)) &&
		decl.type;
	const type = node ? c.getTypeFromTypeNode(node) : resolved;

	let text: string;
	const valueAlias = radixValueAlias(type, c);
	if (valueAlias) text = valueAlias.expansion;
	else if (type.aliasSymbol || !type.isUnion()) text = print(type);
	else {
		const members = type.types.filter(
			(m) => !(m.flags & ts.TypeFlags.Undefined),
		);
		text =
			members.length === type.types.length
				? print(type)
				: unionText(members, c);
	}

	// Aliases nested deeper (`(checked: CheckedState) => void`, `Boundary[]`).
	const aliases = new Map<string, string>();
	collectValueAliases(type, c, aliases);
	for (const [name, expansion] of aliases) {
		text = text.replace(new RegExp(`\\b${name}\\b(\\[\\])?`, "g"), (_, arr) =>
			arr ? `(${expansion})[]` : expansion,
		);
	}
	return text;
}

function describe(
	symbol: ts.Symbol,
	location: ts.Node,
	c: ts.TypeChecker,
): Omit<RadixProp, "pkg"> {
	const type = c.getTypeOfSymbolAtLocation(symbol, location);
	const optional = (symbol.flags & ts.SymbolFlags.Optional) !== 0;
	const defaultTag = symbol.getJsDocTags(c).find((t) => t.name === "default");
	const defaultText = defaultTag?.text
		? ts.displayPartsToString(defaultTag.text)
		: "";
	return {
		name: symbol.name,
		type: cell(typeText(symbol, type, c)),
		optional,
		defaultValue: defaultText ? `\`${cell(defaultText)}\`` : "-",
		description: cell(
			ts.displayPartsToString(symbol.getDocumentationComment(c)),
		),
	};
}

/**
 * Props of `componentName` (exported from `src/components/unstyled/<module>`)
 * that a Radix package declares, minus any the wrapper declares itself.
 * `forwardsDomAttributes` says whether React's DOM attribute props are part of
 * the type too (they're not listed, but the page should say they're accepted).
 * Returns no props when the component isn't found or wraps nothing from Radix.
 */
export function radixPropsOf(
	moduleName: string,
	componentName: string,
	ownProps: ReadonlySet<string>,
): { props: RadixProp[]; forwardsDomAttributes: boolean } {
	const none = { props: [], forwardsDomAttributes: false };
	const { program: p, checker: c } = load();
	const file =
		p.getSourceFile(join(SRC_DIR, `${moduleName}.tsx`)) ??
		p.getSourceFile(join(SRC_DIR, `${moduleName}.ts`));
	if (!file) return none;
	const moduleSymbol = c.getSymbolAtLocation(file);
	if (!moduleSymbol) return none;

	const exported = c
		.getExportsOfModule(moduleSymbol)
		.find((s) => s.name === componentName);
	if (!exported) return none;

	const componentType = c.getTypeOfSymbolAtLocation(exported, file);
	const signature = componentType.getCallSignatures()[0];
	const propsParam = signature?.parameters[0];
	if (!propsParam) return none;
	const propsType = c.getTypeOfSymbolAtLocation(propsParam, file);

	// A union props type (Accordion's single | multiple) only exposes the
	// props common to every variant; collect each variant's instead, so `type`
	// and `value` show up with every shape they can take.
	const variants = propsType.isUnion() ? propsType.types : [propsType];
	const byName = new Map<
		string,
		RadixProp & { types: string[]; inVariants: number }
	>();
	let forwardsDomAttributes = false;

	for (const variant of variants) {
		for (const symbol of c.getPropertiesOfType(variant)) {
			if (ownProps.has(symbol.name)) continue;
			const decls = symbol.declarations ?? [];
			const pkg = decls.map(radixPackageOf).find(Boolean);
			if (!pkg) {
				if (
					symbol.name === "className" &&
					decls.some((d) => REACT_TYPES_PATH.test(d.getSourceFile().fileName))
				) {
					forwardsDomAttributes = true;
				}
				continue;
			}

			const row = describe(symbol, file, c);
			const existing = byName.get(row.name);
			if (!existing) {
				byName.set(row.name, {
					...row,
					pkg,
					types: [row.type],
					inVariants: 1,
				});
				continue;
			}
			existing.inVariants++;
			if (!existing.types.includes(row.type)) existing.types.push(row.type);
			existing.optional ||= row.optional;
			existing.description ||= row.description;
			if (existing.defaultValue === "-")
				existing.defaultValue = row.defaultValue;
		}
	}

	const props = [...byName.values()].map(({ types, inVariants, ...row }) => ({
		...row,
		// Parenthesize function types so `A => B | C => D` stays unambiguous.
		type: types
			.map((t) => (types.length > 1 && t.includes("=>") ? `(${t})` : t))
			.join(" \\| "),
		// Missing from some variant ⇒ not required overall.
		optional: row.optional || inVariants < variants.length,
	}));
	return { props, forwardsDomAttributes };
}

/**
 * Rows for the Radix-declared props, in the same shape as `membersTable`'s.
 * With `header: false` they're meant to be appended to that table.
 */
export function radixPropsRows(props: RadixProp[], header: boolean): string {
	let md = header
		? "| Prop | Type | Required | Default | Description |\n| --- | --- | --- | --- | --- |\n"
		: "";
	for (const p of props) {
		md += `| \`${p.name}\` | \`${p.type}\` | ${p.optional ? "No" : "Yes"} | ${p.defaultValue} | ${p.description} |\n`;
	}
	return md;
}
