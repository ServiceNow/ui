/**
 * Documents types that come from `@servicenow/ui-sdk` as if they were this
 * package's own.
 *
 * Much of the React surface is SDK types: some are re-exported unchanged
 * (`export type { ListSort } from "@servicenow/ui-sdk"`), and some are
 * renamed or extended (`type NowFormSubmitEvent = FormSubmitEvent`,
 * `type UseGlideListState = ListLoaderState & { refetch }`). TypeDoc runs
 * with `excludeExternals`, so the React JSON has no declarations for any of
 * them. Without this step a re-export vanishes from the page and an alias
 * collapses to a bare name.
 *
 * The declarations come from the SDK's own TypeDoc JSON, which
 * `docs:typedoc` regenerates first. Two things happen with them:
 *
 * - `withSdkReexports` appends each SDK type a module re-exports to that
 *   module's children, under the name the module exports it as.
 * - `expandSdkReferences` replaces a reference to an SDK type with its
 *   definition: in a bare alias (the alias renders with the SDK type's
 *   fields, keeping its own description) and in an intersection part (the
 *   SDK type's fields join the table instead of an "Also accepts" note).
 */

import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import ts from "typescript";
import {
	KIND,
	membersOf,
	type Node,
} from "../../../scripts/docs-markdown-lib.mts";

const SDK_PACKAGE = "@servicenow/ui-sdk";
const SDK_TYPEDOC_JSON = "../sdk/docs/typedoc/documentation.json";
const SRC_DIR = "./src";

const TYPE_KINDS = new Set<number>([
	KIND.typeAlias,
	KIND.interface,
	KIND.class,
]);

type SdkIndex = { byName: Map<string, Node>; byId: Map<number, Node> };

/**
 * Nodes that came from the SDK's JSON. A numeric reference target is an id in
 * the JSON the node came from, so it only means an SDK id inside these.
 */
const fromSdk = new WeakSet<Node>();

/** The SDK's exported types, by name and by TypeDoc id. */
export function loadSdkTypes(): SdkIndex {
	if (!existsSync(SDK_TYPEDOC_JSON)) {
		throw new Error(
			`${SDK_TYPEDOC_JSON} does not exist — run \`pnpm run docs:typedoc\` (it generates the SDK's TypeDoc JSON first)`,
		);
	}
	const doc = JSON.parse(readFileSync(SDK_TYPEDOC_JSON, "utf-8"));
	const children: Node[] = doc.children ?? [];
	const types = children.filter((c) => TYPE_KINDS.has(c.kind));
	for (const c of types) fromSdk.add(c);
	return {
		byName: new Map(types.map((c) => [c.name, c])),
		byId: new Map(types.map((c) => [c.id, c])),
	};
}

/* ───────────────────────────── re-exports ───────────────────────────── */

let program: ts.Program | undefined;

function getProgram(): ts.Program {
	if (program) return program;
	const configPath = ts.findConfigFile(".", ts.sys.fileExists, "tsconfig.json");
	if (!configPath) throw new Error("tsconfig.json not found");
	const config = ts.readConfigFile(configPath, ts.sys.readFile);
	const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, ".");
	program = ts.createProgram(parsed.fileNames, parsed.options);
	return program;
}

/** `components/unstyled/NowForm` → its source file, if there is one. */
function sourceFileOf(moduleName: string): string | undefined {
	for (const ext of [".tsx", ".ts"]) {
		const path = resolve(join(SRC_DIR, `${moduleName}${ext}`));
		if (existsSync(path)) return path;
	}
	return undefined;
}

function isSdkDeclarationFile(fileName: string): boolean {
	return (
		fileName.includes("/packages/sdk/") ||
		fileName.includes(`/node_modules/${SDK_PACKAGE}/`)
	);
}

/**
 * The SDK types a module re-exports directly — `export { type X } from
 * "@servicenow/ui-sdk"`, or an import exported again — as
 * `[exportedName, sdkName]` pairs. A re-export of a local module that in
 * turn re-exports the SDK isn't direct: that module's page documents it.
 */
function sdkReexportsOf(moduleName: string): Array<[string, string]> {
	const file = sourceFileOf(moduleName);
	if (!file) return [];
	const prog = getProgram();
	const source = prog.getSourceFile(file);
	if (!source) return [];
	const checker = prog.getTypeChecker();
	const moduleSymbol = checker.getSymbolAtLocation(source);
	if (!moduleSymbol) return [];

	const pairs: Array<[string, string]> = [];
	for (const exported of checker.getExportsOfModule(moduleSymbol)) {
		if (!(exported.flags & ts.SymbolFlags.Alias)) continue;
		// Follow local import/export hops within this file, but stop at the
		// first symbol declared in another file.
		let target = checker.getImmediateAliasedSymbol(exported);
		while (
			target &&
			target.flags & ts.SymbolFlags.Alias &&
			target.declarations?.every((d) => d.getSourceFile() === source)
		) {
			target = checker.getImmediateAliasedSymbol(target);
		}
		const declFile = target?.declarations?.[0]?.getSourceFile().fileName;
		if (!target || !declFile || !isSdkDeclarationFile(declFile)) continue;
		const resolved =
			target.flags & ts.SymbolFlags.Alias
				? checker.getAliasedSymbol(target)
				: target;
		pairs.push([exported.name, resolved.name]);
	}
	return pairs;
}

/**
 * `module` with every SDK type it re-exports appended to its children, after
 * its own declarations, in export order.
 */
export function withSdkReexports(
	module: Node,
	moduleName: string,
	sdk: SdkIndex,
): Node {
	const own = new Set((module.children ?? []).map((c) => c.name));
	const added: Node[] = [];
	for (const [exportedName, sdkName] of sdkReexportsOf(moduleName)) {
		if (own.has(exportedName) && !isReference(module, exportedName)) continue;
		const node = sdk.byName.get(sdkName);
		if (!node) continue;
		const copy = { ...node, name: exportedName };
		fromSdk.add(copy);
		added.push(copy);
	}
	if (added.length === 0) return module;
	return { ...module, children: [...(module.children ?? []), ...added] };
}

function isReference(module: Node, name: string): boolean {
	return (module.children ?? []).some(
		(c) => c.name === name && c.kind === KIND.reference,
	);
}

/* ─────────────────────────── alias expansion ─────────────────────────── */

/**
 * The SDK declaration a type reference points at: by name from this
 * package's JSON (an external reference), by id from inside the SDK's own.
 * Generic instantiations are left alone — the SDK's definition is in terms
 * of its type parameters, not the arguments given here.
 */
function sdkTarget(t: any, sdk: SdkIndex, inSdk: boolean): Node | undefined {
	if (t?.type !== "reference" || t.typeArguments?.length) return undefined;
	if (typeof t.target === "number") {
		return inSdk ? sdk.byId.get(t.target) : undefined;
	}
	if (t.package === SDK_PACKAGE || t.target?.packageName === SDK_PACKAGE) {
		return sdk.byName.get(t.target?.qualifiedName ?? t.name);
	}
	return undefined;
}

/** An object-shaped type's fields as an inline object type. */
function asReflection(node: Node): any | undefined {
	const members = membersOf(node);
	if (members.length === 0) return undefined;
	return { type: "reflection", declaration: { children: members } };
}

/** `t` with each intersection part that names an SDK object type inlined. */
function expandIntersection(
	t: any,
	sdk: SdkIndex,
	inSdk: boolean,
	depth: number,
): any {
	return {
		...t,
		types: t.types.map((part: any) => {
			const target = sdkTarget(part, sdk, inSdk);
			if (!target || depth > 4) return part;
			const expanded = expandNode(target, sdk, depth + 1);
			if (expanded.type?.type === "intersection") return expanded.type;
			return asReflection(expanded) ?? part;
		}),
	};
}

function flattenIntersection(t: any): any {
	if (t?.type !== "intersection") return t;
	return {
		...t,
		types: t.types.flatMap((p: any) =>
			p?.type === "intersection" ? flattenIntersection(p).types : [p],
		),
	};
}

function expandNode(node: Node, sdk: SdkIndex, depth = 0): Node {
	if (node.kind !== KIND.typeAlias || !node.type) return node;
	const inSdk = fromSdk.has(node);
	const target = sdkTarget(node.type, sdk, inSdk);
	if (target && depth <= 4) {
		// A bare alias: render the SDK type, under this name and description.
		const expanded = expandNode(target, sdk, depth + 1);
		const renamed = {
			...expanded,
			id: node.id,
			name: node.name,
			comment: node.comment ?? expanded.comment,
		};
		if (fromSdk.has(expanded)) fromSdk.add(renamed);
		return renamed;
	}
	if (node.type.type === "intersection") {
		const expanded = {
			...node,
			type: flattenIntersection(
				expandIntersection(node.type, sdk, inSdk, depth),
			),
		};
		if (inSdk) fromSdk.add(expanded);
		return expanded;
	}
	return node;
}

/** `module` with references to SDK types in its aliases expanded in place. */
export function expandSdkReferences(module: Node, sdk: SdkIndex): Node {
	return {
		...module,
		children: (module.children ?? []).map((c) => expandNode(c, sdk)),
	};
}

/* ──────────────────────────── local names ──────────────────────────── */

/**
 * `module` with every reference to an SDK type that the module aliases
 * (`type ButtonVariant = ActionVariant`) renamed to the alias. TypeScript
 * resolves a prop typed with the alias to the SDK name, so without this the
 * Button page's `variant` row would say `ActionVariant`, a name the page
 * never defines. The alias declarations themselves keep the SDK reference,
 * which `expandSdkReferences` needs.
 */
export function preferLocalAliases(module: Node): Node {
	const localName = new Map<string, string>();
	for (const c of module.children ?? []) {
		const t = c.type;
		if (
			c.kind === KIND.typeAlias &&
			t?.type === "reference" &&
			!t.typeArguments?.length &&
			(t.package === SDK_PACKAGE || t.target?.packageName === SDK_PACKAGE)
		) {
			localName.set(t.target?.qualifiedName ?? t.name, c.name);
		}
	}
	if (localName.size === 0) return module;

	const rename = (value: any): any => {
		if (Array.isArray(value)) return value.map(rename);
		if (!value || typeof value !== "object") return value;
		if (
			value.type === "reference" &&
			(value.package === SDK_PACKAGE ||
				value.target?.packageName === SDK_PACKAGE)
		) {
			const local = localName.get(value.target?.qualifiedName ?? value.name);
			if (local) return { type: "reference", name: local };
		}
		const out: any = {};
		for (const [k, v] of Object.entries(value)) out[k] = rename(v);
		return out;
	};

	return {
		...module,
		children: (module.children ?? []).map((c) =>
			localName.has(c.type?.target?.qualifiedName ?? c.type?.name) &&
			c.kind === KIND.typeAlias
				? c
				: rename(c),
		),
	};
}
