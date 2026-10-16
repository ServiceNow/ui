import type { Preview } from "@storybook/react-vite";
import type * as Monaco from "monaco-editor/esm/vs/editor/editor.api";
import { setupMonaco } from "storybook-addon-code-editor";
import { Connect } from "../src/stories/connect";
import { ComponentDocsPage } from "./ComponentDocsPage";
import { componentNameFromTitle } from "./story-title";

declare const __TYPE_PACKAGE_FILES__: Record<string, string[]>;

// ts.ModuleResolutionKind.Bundler, from the real `typescript` package (see
// node_modules/typescript/lib/typescript.d.ts). Monaco's bundled TypeScript
// (5.4, see monaco-editor/package.json) understands this value, but the
// *public* `Monaco.languages.typescript.ModuleResolutionKind` enum Monaco
// exposes predates it (only Classic/NodeJs) — hence the plain numeric
// constant instead of an enum reference. If a future monaco-editor bump
// changes what ordinal 100 means, this comment is the tripwire: re-derive
// the value from that version's bundled `typescript.d.ts`.
const TS_MODULE_RESOLUTION_BUNDLER = 100;

// Register our own packages' types with the live-editor's Monaco instance.
// storybook-addon-code-editor only wires up `react` types out of the box
// (see reactTypesLoader.js), so imports of "@servicenow/nui-react" /
// "@servicenow/nui-core" in the editable demos otherwise get no
// completions. main.ts serves each package's `dist/*.d.ts` as static assets
// and passes the file list here via __TYPE_PACKAGE_FILES__.
setupMonaco({
	onMonacoLoad: async (monaco) => {
		// Editor.js (inside the addon) already called setCompilerOptions once
		// with { jsx: Preserve } by the time this runs; setCompilerOptions
		// replaces the options wholesale rather than merging, so jsx is
		// re-applied here alongside the module resolution our packages' `.d.ts`
		// output needs — their relative imports use an explicit `.js`
		// extension (e.g. `./Accordion.js`, as tsup emits for ESM), which only
		// Bundler/Node16/NodeNext resolution maps back to the sibling `.d.ts`.
		monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
			jsx: monaco.languages.typescript.JsxEmit.Preserve,
			module: monaco.languages.typescript.ModuleKind.ESNext,
			moduleResolution:
				TS_MODULE_RESOLUTION_BUNDLER as Monaco.languages.typescript.ModuleResolutionKind,
			esModuleInterop: true,
			allowSyntheticDefaultImports: true,
		});

		await Promise.all(
			Object.entries(__TYPE_PACKAGE_FILES__).flatMap(([pkg, files]) =>
				files.map(async (file) => {
					// Best-effort: one failed fetch shouldn't take down every other
					// file's types, so failures are caught per-file rather than left
					// to reject the surrounding Promise.all.
					try {
						// Relative (no leading slash) so it resolves against the
						// current page's base path, same convention
						// reactTypesLoader.js uses — matters when SB_BASE deploys the
						// static build under a subpath.
						const response = await fetch(`${pkg}/${file}.d.ts`);
						if (!response.ok) {
							console.error(
								`[storybook] failed to load types for ${pkg}/${file}: ${response.status}`,
							);
							return;
						}
						monaco.languages.typescript.typescriptDefaults.addExtraLib(
							await response.text(),
							`file:///node_modules/${pkg}/${file}.d.ts`,
						);
					} catch (err) {
						console.error(
							`[storybook] failed to load types for ${pkg}/${file}: ${err instanceof Error ? err.message : err}`,
						);
					}
				}),
			),
		);
	},
});

// Import all component CSS here so Vite bundles them into the initial eager
// CSS chunk (iframe.css). Without this, Vite 8 fails to extract CSS from
// lazy-loaded story chunks, resulting in completely unstyled forms in both
// the dev server and the static build.
import "./preview.css";
import "../src/tokens.css";
import "../src/components/Accordion.css";
import "../src/components/Avatar.css";
import "../src/components/Badge.css";
import "../src/components/Button.css";
import "../src/components/Card.css";
import "../src/components/Checkbox.css";
import "../src/components/Dialog.css";
import "../src/components/Form.css";
import "../src/components/Input.css";
import "../src/components/Menu.css";
import "../src/components/NavigationMenu.css";
import "../src/components/NotificationMessage.css";
import "../src/components/NowList.css";
import "../src/components/NowListFilters.css";
import "../src/components/NowListColumnSelector.css";
import "../src/components/Overlay.css";
import "../src/components/Popover.css";
import "../src/components/Progress.css";
import "../src/components/RadioGroup.css";
import "../src/components/ScrollArea.css";
import "../src/components/Select.css";
import "../src/components/Separator.css";
import "../src/components/Slider.css";
import "../src/components/Switch.css";
import "../src/components/Tabs.css";
import "../src/components/Toggle.css";
import "../src/components/Tooltip.css";
import "../src/components/Typeahead.css";

const preview: Preview = {
	// Toolbar switches for the token sets in tokens.css. Set on <html> so
	// portalled overlays pick them up too.
	globalTypes: {
		theme: {
			description: "Color theme",
			toolbar: {
				title: "Theme",
				icon: "contrast",
				items: ["light", "dark"],
				dynamicTitle: true,
			},
		},
		density: {
			description: "Spacing density",
			toolbar: {
				title: "Density",
				icon: "component",
				items: ["normal", "comfy", "cozy"],
				dynamicTitle: true,
			},
		},
	},
	initialGlobals: { theme: "light", density: "normal" },
	// Generates a "Docs" entry for every story file, rendered via
	// ComponentDocsPage (the generated docs/<Title>.md when one exists).
	tags: ["autodocs"],
	// Wraps NowForm/NowList stories in the "Connect to a live instance" banner
	// (see src/stories/connect.tsx) — collapsed and inert unless a story reads
	// `useConnected()` and opts into fetching for real. Every other story's
	// title doesn't match, so it renders unwrapped.
	decorators: [
		(Story, context) => {
			const root = document.documentElement;
			root.setAttribute("data-theme", context.globals.theme ?? "light");
			if (context.globals.density && context.globals.density !== "normal") {
				root.setAttribute("data-density", context.globals.density);
			} else {
				root.removeAttribute("data-density");
			}
			return <Story />;
		},
		(Story, context) => {
			const name = componentNameFromTitle(context.title);
			return name === "NowForm" || name === "NowList" ? (
				<Connect>
					<Story />
				</Connect>
			) : (
				<Story />
			);
		},
	],
	parameters: {
		layout: "padded",
		// Hide the Controls, Actions, and Interactions panels across every
		// story — the sidebar is intentionally just the live-editor demos.
		// This is UI-only: the (play) stories still run headlessly via
		// @storybook/addon-vitest (`pnpm test:interaction` / CI).
		controls: { disable: true },
		actions: { disable: true },
		interactions: { disable: true },
		docs: { page: ComponentDocsPage },
		options: {
			// storySort's source text is extracted and re-evaluated as plain JS
			// (by the Node-side index generator, and again in the manager) — no
			// TS syntax and no closures over anything outside the function, so
			// this stays a self-contained, untyped comparator.
			//
			// PINNED_COMPONENT_ORDER's keys sort first, by their value, ahead of
			// everything else (which falls back to alphabetical) — `includes`
			// rather than an exact match so this doesn't care about the
			// "Components/" prefix or a decorated title. Add a key, don't add
			// another branch, if another component needs pinning.
			//
			// Two entries from the same component (both titles include
			// "NowForm", say) must compare equal here, or the comparator isn't
			// a valid total order. Within that tie, the autodocs entry sorts
			// first — collapsing the component in the sidebar and clicking it
			// should land on Docs, not on whichever story happens to sort
			// first — and stories otherwise keep their registration order.
			storySort: (a, b) => {
				const PINNED_COMPONENT_ORDER = { NowForm: 100, NowList: 150 };
				const UNPINNED_COMPONENT_RANK = 1000;
				const componentRank = (title) => {
					const pinnedName = Object.keys(PINNED_COMPONENT_ORDER).find((name) =>
						title.includes(name),
					);
					return pinnedName
						? PINNED_COMPONENT_ORDER[pinnedName]
						: UNPINNED_COMPONENT_RANK;
				};

				if (a.title !== b.title) {
					const rankDiff = componentRank(a.title) - componentRank(b.title);
					return rankDiff !== 0
						? rankDiff
						: a.title.localeCompare(b.title, undefined, { numeric: true });
				}

				if (a.type !== b.type) return a.type === "docs" ? -1 : 1;
				return 0;
			},
		},
	},
};

export default preview;
