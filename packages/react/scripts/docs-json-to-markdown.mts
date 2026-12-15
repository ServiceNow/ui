#!/usr/bin/env tsx
/**
 * Turn the per-module TypeDoc JSON in `docs/typedoc/` into the markdown
 * fragments the pages in `docs/` pull in via markdown-autodocs:
 *
 *   docs/generated/<Module>.props.generated.md   — a table per exported *Props
 *   docs/generated/<Module>.types.generated.md   — the module's other types
 *   docs/generated/<Module>.controls.generated.json — the props explorer's
 *     controls, only for a page with a `<!-- PROPS-EXPLORER … -->` marker. Read
 *     by the docs site's sync-docs, which runs `docs:typedoc` first (it's
 *     gitignored like the rest of docs/generated/).
 *
 * A part with an anatomy definition (`docs/anatomy/<Component>.anatomy.ts`)
 * opens its section with what it renders, its class and its note.
 *
 * Props tables list *own* members only. Whatever a props type extends (a React
 * attribute set, a Radix primitive's props) is reported as a one-line
 * "Extends …" note above the table, because those tables belong to React and
 * Radix, not to us.
 *
 * The generic type-formatting/markdown-emitting helpers (`formatType`,
 * `summaryOf`, the types-table renderer, …) live in the shared
 * `scripts/docs-markdown-lib.mts` — this file only holds what's specific to
 * documenting React components (Props types, Radix primitives, JSX
 * detection).
 */

import {
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
	defaultOf,
	formatType,
	intersectionMembers,
	isFunctionNode,
	KIND,
	membersOf,
	membersTable,
	type Node,
	referenceName,
	referencePackage,
	renderTypesSection,
	summaryOf,
} from "../../../scripts/docs-markdown-lib.mts";
import type { Anatomy } from "../docs/anatomy/types.ts";
import { partSummary } from "./anatomy/render-markdown.mts";
import { radixPropsOf, radixPropsRows } from "./radix-props.mts";
import {
	expandSdkReferences,
	loadSdkTypes,
	preferLocalAliases,
	withSdkReexports,
} from "./sdk-types.mts";

const OWN_PACKAGE = "@servicenow/ui-react";
const TYPEDOC_DIR = "./docs/typedoc";
const OUTPUT_DIR = "./docs/generated";
const DOCS_DIR = "./docs";
const ANATOMY_DIR = "./docs/anatomy";

/* ────────────────────────── structure helpers ────────────────────────── */

/** The `React.ComponentProps*` helpers, whose own prop list is never the point. */
const COMPONENT_PROPS_HELPERS = /^React\.ComponentProps(WithRef|WithoutRef)?$/;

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
					pkg: referencePackage(wrapped, OWN_PACKAGE) ?? wrapped.package,
					kind: "primitive",
				});
				return;
			}
		}

		bases.push({
			label: formatType(t),
			pkg: referencePackage(t, OWN_PACKAGE),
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
		const pkg = referencePackage(t, OWN_PACKAGE);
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
	if (isFunctionNode(node)) return /^[A-Z]/.test(node.name);
	if (node.kind !== KIND.variable) return false;
	const name = node.type ? formatType(node.type) : "";
	return /^React\.(ForwardRefExoticComponent|FunctionComponent|FC|MemoExoticComponent)/.test(
		name,
	);
}

/** Anything callable — components, hooks, and helper functions. */
function isCallable(node: Node): boolean {
	return isFunctionNode(node) || isComponent(node);
}

/* ─────────────────────────── markdown emitters ────────────────────────── */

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
					pkg: referencePackage(type, OWN_PACKAGE),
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
function describeProps(
	propsType: Node | undefined,
	component?: Node,
	moduleName?: string,
): string {
	const blocks: string[] = [];

	const summary = summaryOf(propsType) || summaryOf(component);
	if (summary) blocks.push(`${summary}\n`);

	const union = unionNote(propsType);
	if (union) blocks.push(union);

	let members = membersOf(propsType);
	let bases = basesOf(propsType);
	// An intersection props type (`Common & { own props }`) keeps its own
	// fields on the inline operand rather than as children, so `membersOf`
	// finds nothing and only the "accepts every prop of Common" note survives
	// — the type's own props end up in no table at all.
	if (members.length === 0 && propsType?.type?.type === "intersection") {
		members = (propsType.type.types ?? [])
			.flatMap(intersectionMembers)
			// `prop?: never` bars a prop from the other mode rather than
			// declaring one — listing them would read as if `table` were a
			// data-mode prop. The union note already says the modes can't mix.
			.filter(
				(m: Node) =>
					!(m.type?.type === "intrinsic" && m.type?.name === "never"),
			);
	}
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

	// The note above only names the Radix primitive; spell out what it brings,
	// in the same table as our own props (ours first).
	const radix =
		component &&
		moduleName &&
		bases.some((b) => b.pkg?.startsWith("@radix-ui/"))
			? radixPropsOf(
					moduleName,
					component.name,
					new Set(members.map((m) => m.name)),
				)
			: { props: [], forwardsDomAttributes: false };

	if (members.length > 0) {
		blocks.push(
			membersTable(members, "Prop") + radixPropsRows(radix.props, false),
		);
	} else if (radix.props.length > 0) {
		blocks.push(radixPropsRows(radix.props, true));
	} else if (bases.length === 0 && !union) {
		blocks.push("_No props._\n");
	}

	if (radix.props.length > 0 && radix.forwardsDomAttributes) {
		blocks.push(
			"Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.\n",
		);
	}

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
			body: describeProps(propsType, component, moduleName),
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

	const summaries = partSummaries.get(moduleName) ?? new Map<string, string>();
	for (const section of sections) {
		const summary = summaries.get(section.heading);
		if (summary) section.body = `${summary}\n\n${section.body}`;
	}
	const missing = [...summaries.keys()].filter(
		(name) => !sections.some((s) => s.heading === name),
	);
	if (missing.length) {
		throw new Error(
			`the anatomy exports ${missing.join(", ")}, but the props have no section for it`,
		);
	}

	// A lone section needs no subheading — the page's own "Props" heading
	// already names what it belongs to.
	if (sections.length === 1) return sections[0].body;

	return sections.map((s) => `### \`${s.heading}\`\n\n${s.body}`).join("\n");
}

/** Module name → exported part → its anatomy summary. */
const partSummaries = new Map<string, Map<string, string>>();
for (const file of readdirSync(ANATOMY_DIR).filter((f) =>
	f.endsWith(".anatomy.ts"),
)) {
	const url = pathToFileURL(resolve(ANATOMY_DIR, file));
	const anatomy: Anatomy = (await import(url.href)).default;
	const moduleName = anatomy.entry.replace(`${OWN_PACKAGE}/`, "");
	const summaries = partSummaries.get(moduleName) ?? new Map<string, string>();
	for (const part of anatomy.parts) {
		if (part.kind === "export")
			summaries.set(part.name, partSummary(anatomy, part));
	}
	partSummaries.set(moduleName, summaries);
}

/* ──────────────────────────── props explorer ──────────────────────────── */

/** Pages that ask for a props explorer, with `<!-- PROPS-EXPLORER … -->`. */
const EXPLORER_MARKER = /<!-- PROPS-EXPLORER\b/;

type Control = { required?: true; description?: string } & (
	| {
			name: string;
			control: "select";
			options: string[] | number[];
			default?: string | number;
	  }
	| { name: string; control: "boolean"; default?: boolean }
	| { name: string; control: "text"; default?: string }
	| { name: string; control: "number"; default?: number }
	| { name: string; control: "node" }
);

/**
 * While every prop in `when` has that value, the props in `excludes` can't be
 * set and those in `requires` must be. One per variant of a union props type
 * (`type XProps = A | B`), from the variant's literal-typed props (`when`),
 * its `prop?: never` (`excludes`) and the props only it requires.
 */
type Rule = {
	when: Record<string, string | number | boolean>;
	excludes?: string[];
	requires?: string[];
};

/**
 * Every type alias this package exports, by name, so a prop typed with an
 * alias from another module (`size?: InputSize` in Typeahead) still resolves.
 * The split runs TypeDoc once per module, so an id only means something in its
 * own module's JSON.
 */
const aliasesByName = new Map<string, Node>();

/** The `@default` tag as a JSON value (`"primary"` → `primary`), if it parses. */
function defaultValueOf(node: Node): unknown {
	const raw = defaultOf(node).replace(/^`|`$/g, "");
	if (raw === "-") return undefined;
	try {
		return JSON.parse(raw);
	} catch {
		return undefined;
	}
}

/**
 * One props explorer control per own prop whose type is simple: a union of
 * string or of number literals (a select), `boolean` (a toggle), `string` (a
 * text field), `number` (a number field) or `React.ReactNode` (left to the
 * site to pick). Other types get no control, and neither does `className`,
 * which only matters to a reader's own CSS. A reference to one of this
 * package's aliases is followed once, in this module or another.
 */
function controlOf(member: Node, module: Node): Control | undefined {
	if (member.name === "className") return undefined;
	let type = member.type;
	if (type?.type === "reference" && typeof type.target === "number") {
		const local = module.children?.find(
			(c) => c.id === type.target && c.name === type.name,
		);
		type = (local ?? aliasesByName.get(type.name))?.type ?? type;
	}
	const fallback = defaultValueOf(member);
	const { name } = member;

	if (type?.type === "union") {
		const literals = (type.types ?? []).filter(
			(t: any) => !(t.type === "intrinsic" && t.name === "undefined"),
		);
		if (
			literals.length > 0 &&
			literals.every(
				(t: any) => t.type === "literal" && typeof t.value === "string",
			)
		) {
			const options = literals.map((t: any) => t.value as string);
			return {
				name,
				control: "select",
				options,
				...(typeof fallback === "string" ? { default: fallback } : {}),
			};
		}
		if (
			literals.length > 0 &&
			literals.every(
				(t: any) => t.type === "literal" && typeof t.value === "number",
			)
		) {
			const options = literals.map((t: any) => t.value as number);
			return {
				name,
				control: "select",
				options,
				...(typeof fallback === "number" ? { default: fallback } : {}),
			};
		}
	}
	if (type?.type === "intrinsic" && type.name === "boolean") {
		return {
			name,
			control: "boolean",
			...(typeof fallback === "boolean" ? { default: fallback } : {}),
		};
	}
	if (type?.type === "intrinsic" && type.name === "string") {
		return {
			name,
			control: "text",
			...(typeof fallback === "string" ? { default: fallback } : {}),
		};
	}
	if (type?.type === "intrinsic" && type.name === "number") {
		return {
			name,
			control: "number",
			...(typeof fallback === "number" ? { default: fallback } : {}),
		};
	}
	if (type?.type === "reference" && referenceName(type) === "React.ReactNode") {
		return { name, control: "node" };
	}
	return undefined;
}

/**
 * The props one variant of a union props type declares, following this
 * module's own interfaces and aliases through intersections. What the variant
 * pulls in from React or Radix is left out, as in the props table.
 */
function variantMembers(type: any, module: Node): Node[] {
	if (type?.type === "reference" && typeof type.target === "number") {
		const local = module.children?.find((c) => c.id === type.target);
		if (!local) return [];
		return local.type ? variantMembers(local.type, module) : membersOf(local);
	}
	if (type?.type === "intersection")
		return (type.types ?? []).flatMap((t: any) => variantMembers(t, module));
	if (type?.type === "reflection") return intersectionMembers(type);
	return [];
}

const isNever = (m: Node) =>
	m.type?.type === "intrinsic" && m.type?.name === "never";

/** A prop typed as one literal (`iconOnly: true`), which picks its variant. */
function literalOf(m: Node): string | number | boolean | undefined {
	const value = m.type?.type === "literal" ? m.type.value : undefined;
	return ["string", "number", "boolean"].includes(typeof value)
		? value
		: undefined;
}

/**
 * Controls and rules for a union props type. A prop gets a control if any
 * variant lets it be set, and is required only if every variant requires it.
 * A prop that is a boolean literal in each variant (`iconOnly?: false` in one,
 * `iconOnly: true` in the other) is a boolean.
 */
function unionControls(
	union: any[],
	module: Node,
): { props: Control[]; rules: Rule[] } {
	const variants = union.map((t) => variantMembers(t, module));
	const names = [...new Set(variants.flat().map((m) => m.name))];
	const props: Control[] = [];
	for (const name of names) {
		const declared = variants
			.map((members) => members.find((m) => m.name === name))
			.filter((m): m is Node => m !== undefined && !isNever(m));
		if (declared.length === 0) continue;
		const booleans = declared.every((m) => typeof literalOf(m) === "boolean");
		const fallback = declared.map(defaultValueOf).find((d) => d !== undefined);
		const control: Control | undefined = booleans
			? {
					name,
					control: "boolean",
					...(typeof fallback === "boolean" ? { default: fallback } : {}),
				}
			: controlOf(declared[0], module);
		if (!control) continue;
		const description = declared.map(summaryOf).find(Boolean);
		if (description) control.description = description;
		const required = variants.every((members) =>
			members.some(
				(m) => m.name === name && !isNever(m) && !m.flags?.isOptional,
			),
		);
		props.push(required ? { ...control, required: true } : control);
	}
	const controlled = new Set(props.map((c) => c.name));
	const alwaysRequired = new Set(
		props.filter((c) => c.required).map((c) => c.name),
	);
	const rules: Rule[] = [];
	for (const members of variants) {
		const when = Object.fromEntries(
			members.flatMap((m) => {
				const value = literalOf(m);
				return value !== undefined && controlled.has(m.name)
					? [[m.name, value]]
					: [];
			}),
		);
		const excludes = members
			.filter((m) => isNever(m) && controlled.has(m.name))
			.map((m) => m.name);
		const requires = members
			.filter(
				(m) =>
					!isNever(m) &&
					!m.flags?.isOptional &&
					!(m.name in when) &&
					controlled.has(m.name) &&
					!alwaysRequired.has(m.name),
			)
			.map((m) => m.name);
		if (Object.keys(when).length === 0) continue;
		if (excludes.length === 0 && requires.length === 0) continue;
		rules.push({
			when,
			...(excludes.length ? { excludes } : {}),
			...(requires.length ? { requires } : {}),
		});
	}
	return { props, rules };
}

/**
 * Controls for the module's component of the same name, from its own props.
 * Undefined when the module has no such component and props type.
 */
function renderControls(module: Node, moduleName: string): string | undefined {
	const children = module.children ?? [];
	const propsType = children.find((c) => c.name === `${moduleName}Props`);
	if (!propsType) return undefined;
	if (propsType.type?.type === "union") {
		const { props, rules } = unionControls(propsType.type.types ?? [], module);
		return `${JSON.stringify(
			{ component: moduleName, props, ...(rules.length ? { rules } : {}) },
			null,
			"\t",
		)}\n`;
	}
	const props = membersOf(propsType)
		.map((m) => {
			const control = controlOf(m, module);
			const description = summaryOf(m);
			if (control && description) control.description = description;
			// Required props are never dropped from the preview or snippet.
			return control && !m.flags?.isOptional
				? { ...control, required: true as const }
				: control;
		})
		.filter((c): c is Control => c !== undefined);
	return `${JSON.stringify({ component: moduleName, props }, null, "\t")}\n`;
}

/**
 * Types fragment for one module — everything that isn't a Props type or
 * callable, including the SDK types it re-exports or aliases (see
 * `sdk-types.mts`).
 */
function renderTypes(
	module: Node,
	moduleName: string,
	modulePath: string,
): string {
	return renderTypesSection(
		expandSdkReferences(
			withSdkReexports(module, modulePath, sdkTypes),
			sdkTypes,
		),
		moduleName,
		(child) => /Props$/.test(child.name) || isCallable(child),
	);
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

for (const file of files) {
	const doc = JSON.parse(readFileSync(join(TYPEDOC_DIR, file), "utf-8"));
	const module: Node = doc.children?.[0] ?? doc;
	for (const child of module.children ?? []) {
		if (child.kind === KIND.typeAlias) aliasesByName.set(child.name, child);
	}
}

const sdkTypes = loadSdkTypes();

console.log(`Converting ${files.length} TypeDoc modules to markdown...\n`);

let failed = 0;

for (const file of files) {
	const moduleName = basename(file, ".json");
	try {
		const doc = JSON.parse(readFileSync(join(TYPEDOC_DIR, file), "utf-8"));
		const module: Node = preferLocalAliases(doc.children?.[0] ?? doc);

		writeFileSync(
			join(OUTPUT_DIR, `${moduleName}.props.generated.md`),
			renderProps(module, moduleName),
			"utf-8",
		);
		writeFileSync(
			join(OUTPUT_DIR, `${moduleName}.types.generated.md`),
			renderTypes(module, moduleName, module.name),
			"utf-8",
		);

		const page = join(DOCS_DIR, `${moduleName}.md`);
		const controlsFile = join(
			OUTPUT_DIR,
			`${moduleName}.controls.generated.json`,
		);
		const wantsExplorer =
			existsSync(page) && EXPLORER_MARKER.test(readFileSync(page, "utf-8"));
		const controls = wantsExplorer
			? renderControls(module, moduleName)
			: undefined;
		if (wantsExplorer && !controls) {
			throw new Error(
				`${moduleName}.md asks for a props explorer, but there is no ${moduleName}Props`,
			);
		}
		if (controls) writeFileSync(controlsFile, controls, "utf-8");
		else rmSync(controlsFile, { force: true });

		console.log(`  ✓ ${moduleName}`);
	} catch (error) {
		failed++;
		console.error(`  ✗ ${moduleName}: ${(error as Error).message}`);
	}
}

console.log(`\n${files.length - failed} succeeded, ${failed} failed`);
if (failed > 0) process.exit(1);
