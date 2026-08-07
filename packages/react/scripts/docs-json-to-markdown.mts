#!/usr/bin/env tsx
/**
 * Turn the per-module TypeDoc JSON in `docs/typedoc/` into the markdown
 * fragments the pages in `docs/` pull in via markdown-autodocs:
 *
 *   docs/generated/<Module>.props.generated.md   — a table per exported *Props
 *   docs/generated/<Module>.types.generated.md   — the module's other types
 *
 * Props tables list *own* members only. Whatever a props type extends (a React
 * attribute set, a Radix primitive's props) is reported as a one-line
 * "Extends …" note above the table, because those tables belong to React and
 * Radix, not to us.
 */

import {
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	writeFileSync,
} from "node:fs";
import { basename, join } from "node:path";

const TYPEDOC_DIR = "./docs/typedoc";
const OUTPUT_DIR = "./docs/generated";

/** TypeDoc `ReflectionKind` values this script keys off. */
const KIND = {
	class: 128,
	interface: 256,
	function: 64,
	variable: 32,
	property: 1024,
	typeAlias: 2097152,
	/** A re-export (`export { x } from './y'`) — documented in its own module. */
	reference: 4194304,
} as const;

type Comment = {
	summary?: Array<{ kind: string; text: string }>;
	blockTags?: Array<{
		tag: string;
		content: Array<{ kind: string; text: string }>;
	}>;
};

type Node = {
	id: number;
	name: string;
	kind: number;
	flags?: { isOptional?: boolean; isReadonly?: boolean };
	comment?: Comment;
	type?: any;
	children?: Node[];
	extendedTypes?: any[];
	signatures?: Node[];
};

/* ─────────────────────────── type formatting ─────────────────────────── */

/** Render a TypeDoc type node as the TypeScript source a reader would write. */
function formatType(t: any): string {
	if (!t) return "unknown";

	switch (t.type) {
		case "intrinsic":
			return t.name ?? "unknown";

		case "literal":
			if (typeof t.value === "string") return `'${t.value}'`;
			if (t.value === null) return "null";
			if (t.value === undefined) return "undefined";
			return String(t.value);

		case "union":
			if (!t.types?.length) return "never";
			return t.types.map(formatType).join(" \\| ");

		case "intersection":
			if (!t.types?.length) return "unknown";
			return t.types.map(formatType).join(" & ");

		case "array": {
			const el = formatType(t.elementType);
			return /[|&>]|=>/.test(el) ? `Array<${el}>` : `${el}[]`;
		}

		case "reference": {
			const name = referenceName(t);
			if (!name) return "unknown";
			if (t.typeArguments?.length) {
				return `${name}<${t.typeArguments.map(formatType).join(", ")}>`;
			}
			return name;
		}

		case "reflection": {
			const decl = t.declaration;
			if (decl?.signatures?.length) {
				const sig = decl.signatures[0];
				const params = (sig.parameters ?? []).map((p: any) => {
					const optional = p.flags?.isOptional ? "?" : "";
					return `${p.name}${optional}: ${formatType(p.type)}`;
				});
				return `(${params.join(", ")}) => ${formatType(sig.type)}`;
			}
			if (decl?.children?.length) {
				const props = decl.children.map((c: any) => {
					const readonly = c.flags?.isReadonly ? "readonly " : "";
					const optional = c.flags?.isOptional ? "?" : "";
					return `${readonly}${c.name}${optional}: ${formatType(c.type)}`;
				});
				return `{ ${props.join("; ")} }`;
			}
			if (decl?.indexSignatures?.length) {
				const sig = decl.indexSignatures[0];
				const key = sig.parameters?.[0];
				const keyType = key ? formatType(key.type) : "string";
				return `{ [${key?.name ?? "key"}: ${keyType}]: ${formatType(sig.type)} }`;
			}
			return "object";
		}

		case "tuple": {
			if (!t.elements?.length) return "[]";
			const els = t.elements.map((e: any) =>
				e.name ? `${e.name}: ${formatType(e)}` : formatType(e),
			);
			return `[${els.join(", ")}]`;
		}

		case "indexedAccess":
			return `${formatType(t.objectType)}[${formatType(t.indexType)}]`;

		case "typeOperator":
			return `${t.operator} ${formatType(t.target)}`;

		case "predicate":
			return `${t.name} is ${formatType(t.targetType)}`;

		case "query":
			return `typeof ${formatType(t.queryType)}`;

		case "templateLiteral":
			return "`…`";

		default:
			if (t.name) return t.name;
			if (t.value !== undefined) return String(t.value);
			return "unknown";
	}
}

/**
 * Display name for a reference. Prefers the qualified name (`React.RefAttributes`
 * over `RefAttributes`) so a reader can tell where the type comes from.
 */
function referenceName(t: any): string | undefined {
	// A generic parameter is only ever meaningful bare: `T`, not `FooProps.T`.
	if (t.refersToTypeParameter) return t.name;
	const qualified =
		t.qualifiedName ??
		(typeof t.target === "object" ? t.target?.qualifiedName : undefined);
	// Radix exports its props through a namespace re-export, so the qualified
	// name is often just the bare name; either way it's the better label.
	return (
		qualified ??
		t.name ??
		(typeof t.target === "object" ? t.target?.name : undefined)
	);
}

/** The npm package a reference resolves to, when it isn't local. */
function referencePackage(t: any): string | undefined {
	const pkg = typeof t.target === "object" ? t.target?.packageName : undefined;
	return pkg && pkg !== "@servicenow/react-components" ? pkg : undefined;
}

/* ───────────────────────────── comment text ───────────────────────────── */

/**
 * Flatten a comment summary into one line of markdown-safe text. Fenced code
 * blocks are dropped — a table cell can't hold them, and the pages carry the
 * worked examples.
 */
function summaryOf(node: Node | undefined): string {
	const parts = node?.comment?.summary;
	if (!parts?.length) return "";
	return parts
		.map((p) => {
			// `{@link Foo.bar}` → `` `bar` ``; `{@link Foo}` → `` `Foo` ``.
			if (p.kind === "inline-tag") {
				const label = p.text.trim().split(/\s+/)[0];
				return `\`${label.split(".").pop()}\``;
			}
			return p.text;
		})
		.join("")
		.replace(/```[\s\S]*?```/g, "")
		.replace(/\s*\n\s*/g, " ")
		.replace(/\|/g, "\\|")
		.replace(/\s+/g, " ")
		.trim();
}

/** `@default` tag value, formatted as inline code. `-` when there is none. */
function defaultOf(node: Node): string {
	const tag = node.comment?.blockTags?.find((t) => t.tag === "@default");
	if (!tag) return "-";
	const raw = tag.content
		.map((c) => c.text)
		.join("")
		.replace(/```\w*/g, "")
		.replace(/```/g, "")
		.replace(/\s+/g, " ")
		.trim();
	return raw ? `\`${raw.replace(/\|/g, "\\|")}\`` : "-";
}

/* ────────────────────────── structure helpers ────────────────────────── */

/** The `React.ComponentProps*` helpers, whose own prop list is never the point. */
const COMPONENT_PROPS_HELPERS = /^React\.ComponentProps(WithRef|WithoutRef)?$/;

/** Own members of an interface, or of a type alias with an object literal type. */
function membersOf(node: Node | undefined): Node[] {
	if (!node) return [];
	const direct = (node.children ?? []).filter((c) => c.kind === KIND.property);
	if (direct.length) return direct;
	const declared: Node[] = node.type?.declaration?.children ?? [];
	return declared.filter((c) => c.kind === KIND.property);
}

/**
 * A base type to credit in an "also accepts" note. `primitive` labels name a
 * Radix component path (`Select.Item`), `type` labels name a type
 * (`SelectItemProps`, `React.ButtonHTMLAttributes<HTMLButtonElement>`) — the
 * note is worded differently for each so neither reads as a typo.
 */
type Base = { label: string; pkg?: string; kind: "primitive" | "type" };

/**
 * `typeof RadixSelect.Item` → `Select.Item`. The import alias is this file's
 * private business; the primitive path is what a reader looks up in the Radix
 * docs.
 */
function radixPrimitivePath(name: string): string {
	const segments = name.split(".");
	segments[0] = segments[0].replace(/^Radix/, "");
	return segments.filter(Boolean).join(".");
}

/**
 * What a props type builds on — `interface X extends Y`, and the reference
 * members of `type X = A & { … }`.
 *
 * `extends React.ComponentPropsWithoutRef<typeof RadixSelect.Item>` is reported
 * as the Radix primitive it wraps rather than as the React helper, since that's
 * where the prop list actually lives.
 */
function basesOf(node: Node | undefined): Base[] {
	if (!node) return [];
	const bases: Base[] = [];

	const push = (t: any) => {
		if (t?.type !== "reference") return;

		const name = referenceName(t);
		if (name && COMPONENT_PROPS_HELPERS.test(name)) {
			const query = (t.typeArguments ?? []).find(
				(a: any) => a?.type === "query",
			);
			const wrapped = query?.queryType;
			if (wrapped?.name) {
				bases.push({
					label: radixPrimitivePath(wrapped.name),
					pkg: referencePackage(wrapped) ?? wrapped.package,
					kind: "primitive",
				});
				return;
			}
		}

		bases.push({
			label: formatType(t),
			pkg: referencePackage(t),
			kind: "type",
		});
	};

	for (const t of node.extendedTypes ?? []) push(t);
	if (node.type?.type === "intersection") {
		for (const t of node.type.types ?? []) push(t);
	}
	// A bare alias — `type XProps = React.ComponentPropsWithoutRef<typeof Y>`.
	if (node.type?.type === "reference") push(node.type);
	return bases;
}

/**
 * Named props types reachable from a component's resolved type — the fallback
 * when the component is declared with an inline
 * `React.ComponentPropsWithoutRef<…>` and exports no props type of its own.
 */
function resolvedPropsRefs(
	t: any,
	found: Base[] = [],
	seen = new Set(),
): Base[] {
	if (!t || typeof t !== "object" || seen.has(t)) return found;
	seen.add(t);

	if (t.type === "reference") {
		const name = referenceName(t);
		const pkg = referencePackage(t);
		// Keep only the props-shaped leaves; the wrappers
		// (ForwardRefExoticComponent, Omit, RefAttributes) are plumbing.
		if (
			name &&
			pkg &&
			/Props$/.test(name) &&
			!found.some((b) => b.label === name)
		) {
			found.push({ label: name, pkg, kind: "type" });
		}
	}

	for (const key of ["types", "typeArguments", "elements"]) {
		for (const child of t[key] ?? []) resolvedPropsRefs(child, found, seen);
	}
	for (const key of ["elementType", "objectType", "target", "declaration"]) {
		if (t[key] && typeof t[key] === "object") {
			resolvedPropsRefs(t[key], found, seen);
		}
	}
	return found;
}

/**
 * Is this node something rendered as JSX? `forwardRef` results are identifiable
 * from their type; plain function components are told apart from helper
 * functions and hooks by React's capitalized-name convention.
 */
function isComponent(node: Node): boolean {
	if (node.kind === KIND.function) return /^[A-Z]/.test(node.name);
	if (node.kind !== KIND.variable) return false;
	const name = node.type ? formatType(node.type) : "";
	return /^React\.(ForwardRefExoticComponent|FunctionComponent|FC|MemoExoticComponent)/.test(
		name,
	);
}

/** Anything callable — components, hooks, and helper functions. */
function isCallable(node: Node): boolean {
	return node.kind === KIND.function || isComponent(node);
}

/* ─────────────────────────── markdown emitters ────────────────────────── */

function membersTable(members: Node[], firstColumn: string): string {
	let md = `| ${firstColumn} | Type | Required | Default | Description |\n| --- | --- | --- | --- | --- |\n`;
	for (const m of members) {
		const required = m.flags?.isOptional ? "No" : "Yes";
		md += `| \`${m.name}\` | \`${formatType(m.type)}\` | ${required} | ${defaultOf(m)} | ${summaryOf(m)} |\n`;
	}
	return md;
}

/** Join labels as `` `A` ``, `` `A` and `B` ``, `` `A`, `B` and `C` ``. */
function joinLabels(labels: string[]): string {
	if (labels.length <= 1) return labels[0] ?? "";
	return `${labels.slice(0, -1).join(", ")} and ${labels.at(-1)}`;
}

/**
 * The "also accepts" note. Radix primitive paths and plain type names get
 * different wording; when both are present each gets its own sentence.
 */
function basesNote(bases: Base[], alsoAccepts: boolean): string {
	if (bases.length === 0) return "";

	const lead = alsoAccepts ? "Also accepts" : "Accepts";
	const sentences: string[] = [];

	for (const kind of ["primitive", "type"] as const) {
		const group = bases.filter((b) => b.kind === kind);
		if (group.length === 0) continue;

		// One package for the whole group reads better as a single trailing note.
		const packages = new Set(group.map((b) => b.pkg ?? ""));
		const shared = packages.size === 1 ? [...packages][0] : "";
		const labels = group.map((b) =>
			shared || !b.pkg
				? `\`${b.label}\``
				: `\`${b.label}\` (from \`${b.pkg}\`)`,
		);
		const suffix = shared ? ` (from \`${shared}\`)` : "";
		const subject =
			kind === "primitive"
				? `every prop of the Radix ${joinLabels(labels)} primitive${group.length > 1 ? "s" : ""}${suffix}`
				: `every prop of ${joinLabels(labels)}${suffix}`;

		sentences.push(`${sentences.length === 0 ? lead : "Plus"} ${subject}.`);
	}

	return `${sentences.join(" ")}\n`;
}

/** Union alias (`type XProps = A | B`) — point at the variants documented below. */
function unionNote(node: Node | undefined): string {
	if (node?.type?.type !== "union") return "";
	const variants = (node.type.types ?? []).map(
		(t: any) => `\`${formatType(t)}\``,
	);
	if (variants.length < 2) return "";
	return `One of ${variants.slice(0, -1).join(", ")} or ${variants.at(-1)}, documented below — the two are mutually exclusive.\n`;
}

/**
 * A plain function component's props, typed inline on its only parameter
 * (`function CardHeader(props: React.HTMLAttributes<HTMLDivElement>)`) rather
 * than through a named type.
 */
function inlineParamProps(component: Node | undefined): {
	bases: Base[];
	members: Node[];
} {
	const param = component?.signatures?.[0]?.parameters?.[0];
	const type = param?.type;
	if (!type) return { bases: [], members: [] };

	if (type.type === "reference") {
		return {
			bases: [
				{
					label: formatType(type),
					pkg: referencePackage(type),
					kind: "type",
				},
			],
			members: [],
		};
	}
	if (type.type === "reflection") {
		const declared: Node[] = type.declaration?.children ?? [];
		return {
			bases: [],
			members: declared.filter((c) => c.kind === KIND.property),
		};
	}
	return { bases: [], members: [] };
}

/** The prop documentation for one component (or one standalone props type). */
function describeProps(propsType: Node | undefined, component?: Node): string {
	const blocks: string[] = [];

	const summary = summaryOf(propsType) || summaryOf(component);
	if (summary) blocks.push(`${summary}\n`);

	const union = unionNote(propsType);
	if (union) blocks.push(union);

	let members = membersOf(propsType);
	let bases = basesOf(propsType);
	// Nothing declared? A forwardRef's resolved type still names the primitive
	// whose props it forwards; a plain function names them on its parameter.
	if (bases.length === 0 && members.length === 0 && !union && component) {
		bases = resolvedPropsRefs(component.type);
		if (bases.length === 0) {
			const inline = inlineParamProps(component);
			bases = inline.bases;
			members = inline.members;
		}
	}

	if (bases.length > 0) blocks.push(basesNote(bases, members.length > 0));

	if (members.length > 0) blocks.push(membersTable(members, "Prop"));
	else if (bases.length === 0 && !union) blocks.push("_No props._\n");

	return blocks.join("\n");
}

/**
 * Props fragment for one module: one subsection per component (headed by the
 * component's name), then one per exported props type that has no component of
 * its own — the shared/variant types a compound props union is built from.
 */
function renderProps(module: Node, moduleName: string): string {
	const children = (module.children ?? []).filter(
		(c) => c.kind !== KIND.reference,
	);

	const propsTypes = children.filter(
		(c) =>
			/Props$/.test(c.name) &&
			(c.kind === KIND.interface || c.kind === KIND.typeAlias),
	);
	const byName = new Map(propsTypes.map((p) => [p.name, p]));
	const claimed = new Set<string>();

	const sections: Array<{ heading: string; body: string }> = [];

	for (const component of children.filter(isComponent)) {
		const propsType = byName.get(`${component.name}Props`);
		if (propsType) claimed.add(propsType.name);
		sections.push({
			heading: component.name,
			body: describeProps(propsType, component),
		});
	}

	for (const propsType of propsTypes) {
		if (claimed.has(propsType.name)) continue;
		sections.push({
			heading: propsType.name,
			body: describeProps(propsType),
		});
	}

	if (sections.length === 0) {
		return `_\`${moduleName}\` exports no components._\n`;
	}

	// A lone section needs no subheading — the page's own "Props" heading
	// already names what it belongs to.
	if (sections.length === 1) return sections[0].body;

	return sections.map((s) => `### \`${s.heading}\`\n\n${s.body}`).join("\n");
}

/**
 * Types fragment for one module: everything exported that isn't a props type or
 * a component. Object-shaped types get a member table of their own; aliases of
 * a union or another named type get a row in a summary table.
 */
function renderTypes(module: Node, moduleName: string): string {
	const rows: string[] = [];
	const sections: string[] = [];

	for (const child of module.children ?? []) {
		if (child.kind === KIND.reference) continue;
		if (/Props$/.test(child.name)) continue;
		if (isCallable(child)) continue;

		const isType =
			child.kind === KIND.typeAlias ||
			child.kind === KIND.interface ||
			child.kind === KIND.class;
		if (!isType) continue;

		const members = membersOf(child);
		if (members.length > 0) {
			const blocks = [`### \`${child.name}\``];
			const summary = summaryOf(child);
			if (summary) blocks.push(summary);
			blocks.push(membersTable(members, "Field"));
			sections.push(blocks.join("\n\n"));
			continue;
		}

		if (child.kind === KIND.class) {
			// A class with no documented members: its purpose is the whole story.
			sections.push(
				`### \`${child.name}\`\n\n${summaryOf(child) || "_No members._"}\n`,
			);
			continue;
		}

		rows.push(
			`| \`${child.name}\` | \`${formatType(child.type)}\` | ${summaryOf(child)} |`,
		);
	}

	if (rows.length === 0 && sections.length === 0) {
		return `_\`${moduleName}\` exports no additional types._\n`;
	}

	const table = rows.length
		? `| Type | Definition | Description |\n| --- | --- | --- |\n${rows.join("\n")}\n`
		: "";

	return [table, ...sections].filter(Boolean).join("\n");
}

/* ─────────────────────────────── main ─────────────────────────────── */

mkdirSync(OUTPUT_DIR, { recursive: true });

if (!existsSync(TYPEDOC_DIR)) {
	console.error(
		`✗ ${TYPEDOC_DIR} does not exist — run \`pnpm run docs:typedoc\` first`,
	);
	process.exit(1);
}

const files = readdirSync(TYPEDOC_DIR)
	.filter((f) => f.endsWith(".json") && f !== "documentation.json")
	.sort();

console.log(`Converting ${files.length} TypeDoc modules to markdown...\n`);

let failed = 0;

for (const file of files) {
	const moduleName = basename(file, ".json");
	try {
		const doc = JSON.parse(readFileSync(join(TYPEDOC_DIR, file), "utf-8"));
		const module: Node = doc.children?.[0] ?? doc;

		writeFileSync(
			join(OUTPUT_DIR, `${moduleName}.props.generated.md`),
			renderProps(module, moduleName),
			"utf-8",
		);
		writeFileSync(
			join(OUTPUT_DIR, `${moduleName}.types.generated.md`),
			renderTypes(module, moduleName),
			"utf-8",
		);
		console.log(`  ✓ ${moduleName}`);
	} catch (error) {
		failed++;
		console.error(`  ✗ ${moduleName}: ${(error as Error).message}`);
	}
}

console.log(`\n${files.length - failed} succeeded, ${failed} failed`);
if (failed > 0) process.exit(1);
