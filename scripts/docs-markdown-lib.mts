/**
 * Shared helpers for turning a TypeDoc JSON module into markdown fragments.
 *
 * Package-specific renderers (each package's own docs-json-to-markdown.mts)
 * import from here rather than redefining these — the JSDoc→markdown
 * conventions (how a union renders, where `@default` comes from, how a
 * comment summary is flattened to one line) are one decision, not one per
 * package, and drifting them apart would mean two doc styles by accident.
 * Package-specific concepts (React's Props-type/Radix-primitive handling)
 * stay in the package's own script.
 */

import { execFileSync } from "node:child_process";
import {
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { basename, join } from "node:path";

/** TypeDoc `ReflectionKind` values the renderers key off. */
export const KIND = {
	class: 128,
	interface: 256,
	function: 64,
	variable: 32,
	property: 1024,
	method: 2048,
	typeAlias: 2097152,
	/** A re-export (`export { x } from './y'`) — documented in its own module. */
	reference: 4194304,
} as const;

export type Comment = {
	summary?: Array<{ kind: string; text: string }>;
	blockTags?: Array<{
		tag: string;
		content: Array<{ kind: string; text: string }>;
	}>;
};

export type Node = {
	id: number;
	name: string;
	kind: number;
	flags?: { isOptional?: boolean; isReadonly?: boolean };
	comment?: Comment;
	type?: any;
	children?: Node[];
	extendedTypes?: any[];
	signatures?: Node[];
	defaultValue?: string;
};

/* ─────────────────────────── type formatting ─────────────────────────── */

/** Render a TypeDoc type node as the TypeScript source a reader would write. */
export function formatType(t: any): string {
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
export function referenceName(t: any): string | undefined {
	// A generic parameter is only ever meaningful bare: `T`, not `FooProps.T`.
	if (t.refersToTypeParameter) return t.name;
	const qualified =
		t.qualifiedName ??
		(typeof t.target === "object" ? t.target?.qualifiedName : undefined);
	return (
		qualified ??
		t.name ??
		(typeof t.target === "object" ? t.target?.name : undefined)
	);
}

/** The npm package a reference resolves to, when it isn't `ownPackage`. */
export function referencePackage(
	t: any,
	ownPackage: string,
): string | undefined {
	const pkg = typeof t.target === "object" ? t.target?.packageName : undefined;
	return pkg && pkg !== ownPackage ? pkg : undefined;
}

/* ───────────────────────────── comment text ───────────────────────────── */

/**
 * Flatten a comment summary into one line of markdown-safe text. Fenced code
 * blocks are dropped — a table cell can't hold them.
 */
export function summaryOf(node: Node | undefined): string {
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
export function defaultOf(node: Node): string {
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

const isMemberKind = (c: Node) =>
	c.kind === KIND.property || c.kind === KIND.method;

/**
 * Own members of an interface, or of a type alias with an object literal
 * type — properties and methods alike. `interface X { validate(): Y }` is a
 * method (kind `method`), not a property whose value type happens to be a
 * function (kind `property`, type `reflection`) — both need to show up, or a
 * method-only interface renders as if it had no members at all.
 */
export function membersOf(node: Node | undefined): Node[] {
	if (!node) return [];
	const direct = (node.children ?? []).filter(isMemberKind);
	if (direct.length) return direct;
	const declared: Node[] = node.type?.declaration?.children ?? [];
	return declared.filter(isMemberKind);
}

export function isFunctionNode(node: Node): boolean {
	return node.kind === KIND.function;
}

/* ─────────────────────────── markdown emitters ────────────────────────── */

/**
 * A method member's type column: its signature, formatted the same way a
 * property's function-typed value would be (`(params) => ReturnType`) — a
 * method has no `.type` of its own, only `.signatures`.
 */
function memberTypeOf(m: Node): string {
	if (m.kind !== KIND.method) return formatType(m.type);
	const sig = m.signatures?.[0];
	if (!sig) return "unknown";
	const params = (sig.parameters ?? []).map((p: any) => {
		const optional = p.flags?.isOptional ? "?" : "";
		return `${p.name}${optional}: ${formatType(p.type)}`;
	});
	return `(${params.join(", ")}) => ${formatType(sig.type)}`;
}

/** A method's doc comment lives on its signature, not the method node itself. */
function memberSummaryOf(m: Node): string {
	if (m.kind !== KIND.method) return summaryOf(m);
	return summaryOf(m.signatures?.[0]) || summaryOf(m);
}

export function membersTable(members: Node[], firstColumn: string): string {
	let md = `| ${firstColumn} | Type | Required | Default | Description |\n| --- | --- | --- | --- | --- |\n`;
	for (const m of members) {
		const required = m.flags?.isOptional ? "No" : "Yes";
		md += `| \`${m.name}\` | \`${memberTypeOf(m)}\` | ${required} | ${defaultOf(m)} | ${memberSummaryOf(m)} |\n`;
	}
	return md;
}

/**
 * A short note crediting what a reference contributes to an intersection —
 * `Omit<X, K>`/`Pick<X, K>` named precisely, anything else as "every field
 * of X". Generic counterpart of a package's own Radix/Props-specific
 * "extends" handling (see `packages/react/scripts/docs-json-to-markdown.mts`).
 */
/**
 * `isSoleOperand` is true when `t` is a *bare* alias (`type X = t`) rather
 * than one part of a real `A & B` intersection. A bare reference might name
 * a union or a primitive-producing utility (`Exclude<X, 'a'>`), which have
 * no "fields" to accept — misleadingly claiming they do is worse than the
 * plain one-line fallback. Only `Omit`/`Pick`, which are meaningless over
 * anything but an object type, are safe to describe by name alone in that
 * case; an intersection operand is always safe, since intersecting a union
 * or primitive with anything else doesn't happen in practice.
 */
function intersectionBaseNote(
	t: any,
	isSoleOperand: boolean,
): string | undefined {
	if (t?.type !== "reference") return undefined;
	const name = referenceName(t);
	if (!name) return undefined;

	if ((name === "Omit" || name === "Pick") && t.typeArguments?.length === 2) {
		const base =
			referenceName(t.typeArguments[0]) ?? formatType(t.typeArguments[0]);
		const keys = formatType(t.typeArguments[1]);
		return name === "Omit"
			? `every field of \`${base}\` except ${keys}`
			: `${keys} of \`${base}\``;
	}
	return isSoleOperand ? undefined : `every field of \`${name}\``;
}

/** An intersection part's own inline members, when it's an object literal. */
export function intersectionMembers(t: any): Node[] {
	if (t?.type !== "reflection") return [];
	const children: Node[] = t.declaration?.children ?? [];
	return children.filter((c) => c.kind === KIND.property);
}

/**
 * Types fragment for one module: everything exported that isn't excluded by
 * `isExcluded` (e.g. a package's own Props-type or callable convention).
 * Object-shaped types get a member table of their own; an intersection
 * (`{ ... } & Base`, `Omit<Base, K> & Extra`) merges its own inline fields
 * into that table and credits what it pulls in from a named base rather than
 * collapsing to an unreadable one-line type dump; aliases of a union or
 * another named type get a row in a summary table.
 */
export function renderTypesSection(
	module: Node,
	moduleName: string,
	isExcluded: (child: Node) => boolean = () => false,
): string {
	const rows: string[] = [];
	const sections: string[] = [];

	for (const child of module.children ?? []) {
		if (child.kind === KIND.reference) continue;
		if (isExcluded(child)) continue;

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

		if (
			child.type?.type === "intersection" ||
			child.type?.type === "reference"
		) {
			// A bare alias (`type X = Pick<Y, K>`) is a one-part "intersection".
			const isSoleOperand = child.type.type === "reference";
			const parts = isSoleOperand ? [child.type] : (child.type.types ?? []);
			const inlineMembers = parts.flatMap(intersectionMembers);
			const baseNotes = parts
				.map((p: unknown) => intersectionBaseNote(p, isSoleOperand))
				.filter((n: string | undefined): n is string => !!n);

			if (inlineMembers.length > 0 || baseNotes.length > 0) {
				const blocks = [`### \`${child.name}\``];
				const summary = summaryOf(child);
				if (summary) blocks.push(summary);
				if (baseNotes.length > 0) {
					blocks.push(`Also accepts ${baseNotes.join(", plus ")}.\n`);
				}
				if (inlineMembers.length > 0) {
					blocks.push(membersTable(inlineMembers, "Field"));
				}
				sections.push(blocks.join("\n\n"));
				continue;
			}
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

/* ───────────────────────────── typedoc split ──────────────────────────── */

/** Run TypeDoc once (reading `./typedoc.json` relative to the caller's cwd). */
function runTypedoc(outputDir: string): Record<string, unknown> {
	const unifiedJson = `${outputDir}/documentation.json`;

	mkdirSync(outputDir, { recursive: true });
	// Clear previous split files first — a category/module renamed or merged
	// away (see docs-typedoc-split.mts) would otherwise leave its old file
	// behind, and the renderer picks up every *.json it finds in this
	// directory regardless of whether anything still references it.
	for (const f of readdirSync(outputDir)) {
		if (f.endsWith(".json")) rmSync(join(outputDir, f));
	}

	console.log("Generating TypeDoc documentation...");
	try {
		execFileSync("typedoc", ["--options", "typedoc.json"], {
			stdio: "inherit",
		});
	} catch {
		console.error("✗ typedoc failed");
		process.exit(1);
	}

	if (!existsSync(unifiedJson)) {
		console.error(`✗ typedoc produced no output at ${unifiedJson}`);
		process.exit(1);
	}

	return JSON.parse(readFileSync(unifiedJson, "utf-8"));
}

/**
 * Run TypeDoc, then split the unified JSON into one file per module so a
 * per-package renderer can emit one markdown fragment per module. Module
 * names are flattened to their basename (`glide/api` → `api.json`) because
 * the docs pages are flat too.
 *
 * For a package scanned with multiple entry points/`expand` (one TypeDoc
 * "module" per source file) — see `runTypedocSplitByCategory` for a package
 * resolved from a single barrel entry point instead.
 */
export function runTypedocSplit(outputDir = "./docs/typedoc"): void {
	const unifiedDoc = runTypedoc(outputDir);

	console.log("\nSplitting documentation into per-module files...");
	const modules: Array<{ name?: string }> = Array.isArray(unifiedDoc.children)
		? (unifiedDoc.children as Array<{ name?: string }>)
		: [];

	const written = new Map<string, string>();

	for (const module of modules) {
		if (!module.name) continue;

		const name = basename(module.name);
		const previous = written.get(name);
		if (previous) {
			console.error(
				`✗ Module name collision: "${module.name}" and "${previous}" both map to ${name}.json`,
			);
			process.exit(1);
		}
		written.set(name, module.name);

		const moduleDoc = { ...unifiedDoc, name, children: [module] };
		writeFileSync(
			join(outputDir, `${name}.json`),
			JSON.stringify(moduleDoc, null, 2),
			"utf-8",
		);
		console.log(`  ✓ ${name}.json`);
	}

	console.log(`\n✓ Split into ${written.size} module files`);

	if (written.size === 0) {
		console.error("✗ No module files were generated");
		process.exit(1);
	}
}

/**
 * Run TypeDoc, then split the unified JSON by `@category` tag instead of by
 * source file — for a package resolved from a single barrel entry point
 * (`entryPoints: ["src/index.ts"]`, the default "resolve" strategy), where
 * there's only one flat symbol graph and no per-file module boundary to
 * split on. `categoryToSlug` names the output file for each category
 * (`"Glide API" -> "api"`) — every category TypeDoc produces must have an
 * entry, so a symbol tagged with a new category doesn't silently vanish.
 */
export function runTypedocSplitByCategory(
	categoryToSlug: Record<string, string>,
	outputDir = "./docs/typedoc",
): void {
	const unifiedDoc = runTypedoc(outputDir);

	console.log("\nSplitting documentation by category...");
	const byId = new Map<number, Node>(
		((unifiedDoc.children as Node[]) ?? []).map((c) => [c.id, c]),
	);

	const byCategory = new Map<string, Node[]>();
	for (const group of (unifiedDoc.groups as any[]) ?? []) {
		for (const cat of group.categories ?? []) {
			const list = byCategory.get(cat.title) ?? [];
			for (const id of cat.children ?? []) {
				const node = byId.get(id);
				if (node) list.push(node);
			}
			byCategory.set(cat.title, list);
		}
	}

	const written = new Map<string, string>();

	for (const [categoryName, children] of byCategory) {
		const slug = categoryToSlug[categoryName];
		if (!slug) {
			console.error(
				`✗ No slug mapping for category "${categoryName}" — add one to categoryToSlug.`,
			);
			process.exit(1);
		}
		const previous = written.get(slug);
		if (previous) {
			console.error(
				`✗ Slug collision: "${previous}" and "${categoryName}" both map to ${slug}.json`,
			);
			process.exit(1);
		}
		written.set(slug, categoryName);

		const categoryDoc = { ...unifiedDoc, name: slug, children };
		writeFileSync(
			join(outputDir, `${slug}.json`),
			JSON.stringify(categoryDoc, null, 2),
			"utf-8",
		);
		console.log(`  ✓ ${slug}.json (${categoryName})`);
	}

	// A category every export got `@internal`-suppressed out of still needs a
	// (empty) page: the hand-written docs page's markdown-autodocs FILE
	// marker points at a generated fragment for this slug regardless, and a
	// missing file would break that transclusion rather than just say "empty".
	for (const [categoryName, slug] of Object.entries(categoryToSlug)) {
		if (written.has(slug)) continue;
		written.set(slug, categoryName);
		const categoryDoc = { ...unifiedDoc, name: slug, children: [] };
		writeFileSync(
			join(outputDir, `${slug}.json`),
			JSON.stringify(categoryDoc, null, 2),
			"utf-8",
		);
		console.log(`  ✓ ${slug}.json (${categoryName}, empty)`);
	}

	console.log(`\n✓ Split into ${written.size} category files`);

	if (written.size === 0) {
		console.error("✗ No category files were generated");
		process.exit(1);
	}
}

/* ─────────────────────────────── docs check ───────────────────────────── */

/**
 * Fail if the checked-in docs are stale.
 *
 * Snapshots `./docs` (relative to the caller's cwd), regenerates everything
 * via `pnpm run docs:generate`, and compares. A difference means someone
 * changed a JSDoc comment or an example without regenerating, so the
 * committed tables no longer describe the code.
 *
 * Content-compared rather than git-compared, so it works on a dirty tree, in
 * a pre-commit hook, and in CI alike. The regenerated files are left in
 * place — on failure they're exactly what should be committed.
 */
export function checkDocsContent(docsDir = "./docs"): void {
	function snapshot(): Map<string, string> {
		const anatomyDir = join(docsDir, "anatomy");
		const diagrams = existsSync(anatomyDir)
			? readdirSync(anatomyDir)
					.filter((name) => name.endsWith(".svg"))
					.map((name) => join(anatomyDir, name))
			: [];
		const pages = readdirSync(docsDir, { withFileTypes: true })
			.filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
			.map((entry) => join(docsDir, entry.name))
			.concat(diagrams)
			.sort();
		return new Map(pages.map((path) => [path, readFileSync(path, "utf-8")]));
	}

	const before = snapshot();

	console.log(`Regenerating docs (${before.size} pages checked)...\n`);
	try {
		execFileSync("pnpm", ["run", "docs:generate"], { stdio: "inherit" });
	} catch {
		console.error("\n✗ Doc generation failed");
		process.exit(1);
	}

	const after = snapshot();
	const stale: string[] = [];

	for (const [path, content] of after) {
		if (before.get(path) !== content) stale.push(path);
	}
	for (const path of before.keys()) {
		if (!after.has(path)) stale.push(`${path} (no longer generated)`);
	}

	if (stale.length > 0) {
		console.error(
			`\n✗ ${stale.length} page(s) were out of date:\n${stale.map((f) => `  ${f}`).join("\n")}\n\n` +
				"They have been regenerated — commit the result.",
		);
		process.exit(1);
	}

	console.log("\n✓ Docs are up to date");
}
