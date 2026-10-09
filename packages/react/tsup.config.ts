import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import type { Plugin } from "esbuild";
import postcss from "postcss";
import postcssImport from "postcss-import";
import { defineConfig } from "tsup";
import { wrapInLayer } from "./scripts/css-layer.mts";

/** PostCSS plugin that removes --ds-* declarations not referenced by any var(). */
const pruneUnusedTokens: postcss.Plugin = {
	postcssPlugin: "prune-unused-tokens",
	Once(root) {
		const referenced = new Set<string>();
		root.walkDecls((decl) => {
			for (const [, name] of decl.value.matchAll(
				/var\(\s*(--ds-[a-z0-9_-]+)/g,
			)) {
				referenced.add(name);
			}
		});
		root.walkRules(":root", (rule) => {
			rule.walkDecls(/^--ds-/, (decl) => {
				if (!referenced.has(decl.prop)) decl.remove();
			});
			if (rule.nodes?.length === 0) rule.remove();
		});
	},
};

/**
 * Esbuild plugin that marks CSS imports as external (preserving them in the
 * JS output) and processes each CSS file through PostCSS at resolve time,
 * writing the result straight to dist.
 */
const processCss: Plugin = {
	name: "process-css",
	setup(build) {
		const srcDir = resolve("src/components");
		const distDir = resolve("dist");
		const processor = postcss([
			postcssImport(),
			pruneUnusedTokens,
			wrapInLayer({ name: "nui", dir: resolve("src") }),
		]);
		const processed = new Set<string>();

		build.onResolve({ filter: /\.css$/ }, async (args) => {
			const cssFile = args.path.replace(/^\.\//, "");

			if (!processed.has(cssFile)) {
				const from = resolve(srcDir, cssFile);
				if (existsSync(from)) {
					mkdirSync(distDir, { recursive: true });
					const css = readFileSync(from, "utf8");
					const result = await processor.process(css, { from });
					writeFileSync(resolve(distDir, cssFile), result.css);
					processed.add(cssFile);
				}
			}

			return { path: `./${cssFile}`, external: true, sideEffects: true };
		});
	},
};

/**
 * Esbuild plugin that rewrites any relative import of a module in
 * src/components/unstyled/ to the styled re-export in src/components/ when
 * one exists. The styled wrapper's own import of its unstyled module is left
 * alone.
 *
 * e.g. unstyled/NowList.tsx imports "./Select" → rewritten to "../Select"
 *      widgets/Reference.tsx imports "../components/unstyled/Typeahead"
 *      → rewritten to "../components/Typeahead"
 *
 * Combined with ignoreAnnotations (which prevents the package.json
 * sideEffects field from stripping CSS imports during the build),
 * this makes CSS flow naturally through the import graph.
 */
const rewriteToStyled: Plugin = {
	name: "rewrite-to-styled",
	setup(build) {
		const unstyledDir = resolve("src/components/unstyled");
		const styledDir = resolve("src/components");

		build.onResolve({ filter: /^\.\.?\// }, (args) => {
			const target = resolve(args.resolveDir, args.path);
			if (dirname(target) !== unstyledDir) return;
			const name = basename(target).replace(/\.tsx?$/, "");
			const styled = resolve(styledDir, `${name}.tsx`);
			if (styled !== args.importer && existsSync(styled)) {
				return { path: styled };
			}
		});
	},
};

const components = [
	"Accordion",
	"AlertDialog",
	"Avatar",
	"Badge",
	"Button",
	"Card",
	"Checkbox",
	"ContextMenu",
	"Dialog",
	"DropdownMenu",
	"Heading",
	"HoverCard",
	"Input",
	"NavigationMenu",
	"NotificationMessage",
	"Popover",
	"Progress",
	"RadioGroup",
	"ReadOnlyValue",
	"ScrollArea",
	"Select",
	"Separator",
	"Slider",
	"Switch",
	"Tabs",
	"Textarea",
	"Toggle",
	"Tooltip",
	"Typeahead",
] as const;

const styledEntries = Object.fromEntries(
	components.map((c) => [c, `src/components/${c}.tsx`]),
);

const unstyledEntries = Object.fromEntries(
	components.map((c) => [`unstyled/${c}`, `src/components/unstyled/${c}.tsx`]),
);

const shared = {
	format: ["esm"] as ["esm"],
	splitting: false,
	dts: true,
	sourcemap: true,
	esbuildOptions(
		options: Parameters<
			NonNullable<import("tsup").Options["esbuildOptions"]>
		>[0],
	) {
		// The package.json "sideEffects": ["*.css"] is for consumers.
		// During our own build it causes esbuild to drop CSS side-effect
		// imports from intermediate styled re-export modules. Ignoring
		// annotations prevents that.
		options.ignoreAnnotations = true;
	},
	external: [
		"react",
		"react-dom",
		"react/jsx-runtime",
		"@servicenow/nui-core",

		// All Radix primitive packages stay external so consumers resolve a
		// single copy from their own node_modules (avoids duplicate React
		// context across @radix-ui/react-* packages).
		/^@radix-ui\//,
	],
};

export default defineConfig([
	// ── Styled build ────────────────────────────────────────────────
	// Includes rewriteToStyled so unstyled sub-components resolve to
	// styled wrappers (which carry CSS side-effect imports).
	{
		...shared,
		entry: {
			index: "src/index.ts",
			...styledEntries,
			FieldWrapper: "src/components/FieldWrapper.tsx",
			NowForm: "src/components/NowForm.tsx",
			NowField: "src/components/NowField.tsx",
			NowList: "src/components/NowList.tsx",

			// Hooks — every hook that anything documents as a subpath import
			// belongs here. The package.json "./*" export maps straight onto
			// "./dist/*.js" with no fallback, so a hook that's missing from this
			// list resolves to nothing for an installed consumer even though the
			// docs page for it says otherwise.
			"hooks/useDataLookup": "src/hooks/useDataLookup.ts",
			"hooks/useDependentChoices": "src/hooks/useDependentChoices.ts",
			"hooks/useGlideActions": "src/hooks/useGlideActions.ts",
			"hooks/useGlideDelete": "src/hooks/useGlideDelete.ts",
			"hooks/useGlideForm": "src/hooks/useGlideForm.ts",
			"hooks/useGlideList": "src/hooks/useGlideList.ts",
			"hooks/useGlideSubmit": "src/hooks/useGlideSubmit.ts",
			"hooks/useReferenceLookup": "src/hooks/useReferenceLookup.ts",

			// Utilities
			cx: "src/lib/cx.ts",
			registry: "src/registry.ts",
			widgets: "src/widgets/index.ts",
		},
		clean: true,
		esbuildPlugins: [processCss, rewriteToStyled],
	},

	// ── Unstyled build ──────────────────────────────────────────────
	// No rewriteToStyled — imports stay within unstyled/, so the
	// output is CSS-free. Consumers bring their own styles.
	{
		...shared,
		entry: {
			unstyled: "src/unstyled.ts",
			...unstyledEntries,
			"unstyled/FieldWrapper": "src/components/unstyled/FieldWrapper.tsx",
			"unstyled/NowForm": "src/components/unstyled/NowForm.tsx",
			"unstyled/NowField": "src/components/unstyled/NowField.tsx",
			"unstyled/NowList": "src/components/unstyled/NowList.tsx",
		},
		clean: false,
		esbuildPlugins: [],
	},
]);
