import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { StorybookConfig } from "@storybook/react-vite";
import { getCodeEditorStaticDirs } from "storybook-addon-code-editor/getStaticDirs";
import { wrapInLayer } from "../scripts/css-layer.mts";
import { examplesAlias } from "../scripts/examples-alias.mts";
import {
	getInstanceProxyConfig,
	isInstanceAvailable,
} from "./instance-proxy.ts";

/**
 * storybook-addon-code-editor's Monaco setup only registers types for
 * `react` (see reactTypesLoader.js) — imports of our own packages in the
 * live-editor demos get no autocompletion. We serve each package's built
 * `dist/*.d.ts` as static assets (below) and list them here so preview.ts
 * can register them with Monaco via `setupMonaco`. Listed dynamically
 * rather than hardcoded so it tracks whatever tsup currently emits
 * (including its content-hashed shared chunks, e.g. `NowForm-*.d.ts`).
 *
 * `dist/` is gitignored build output and `storybook`/`build-storybook` don't
 * depend on `build` first, so a fresh checkout can run this before the
 * package has ever been built — degrade to no types rather than crashing
 * Storybook over what's meant to be an optional enhancement.
 */
function listDtsFiles(dir: string): string[] {
	if (!existsSync(dir)) return [];
	return readdirSync(dir, { recursive: true })
		.filter(
			(entry): entry is string =>
				typeof entry === "string" && entry.endsWith(".d.ts"),
		)
		.map((entry) => entry.replaceAll("\\", "/").replace(/\.d\.ts$/, ""));
}

/**
 * @storybook/addon-vitest's interaction-test runner (`pnpm test:interaction`)
 * schedules one browser context per matched story *file*, even for files
 * with zero "interaction"-tagged stories — it only learns a file's tags
 * after loading it, so every file pays the full per-file browser overhead
 * regardless. On CI that overhead compounds into real cost and flakiness
 * (see vitest-dev/vitest#9437). Under Vitest, narrow `stories` up front to
 * just the files that actually declare an `"interaction"`-tagged story, by
 * scanning file contents — no manual list to keep in sync as tests are
 * added, renamed, or removed.
 */
function listInteractionTestStories(dir: string): string[] {
	const taggedInteraction = /tags:\s*\[[^\]]*\binteraction\b[^\]]*\]/;
	return readdirSync(dir, { recursive: true })
		.filter(
			(entry): entry is string =>
				typeof entry === "string" && entry.endsWith(".stories.tsx"),
		)
		.filter((entry) =>
			taggedInteraction.test(readFileSync(resolve(dir, entry), "utf8")),
		)
		.map((entry) => `../src/${entry.replaceAll("\\", "/")}`);
}

const typePackages = [
	{
		name: "@servicenow/nui-react",
		dir: resolve(import.meta.dirname, "../dist"),
	},
	{
		name: "@servicenow/nui-core",
		dir: resolve(import.meta.dirname, "../../core/dist"),
	},
];

const config: StorybookConfig = {
	stories: process.env.VITEST
		? listInteractionTestStories(resolve(import.meta.dirname, "../src"))
		: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
	addons: ["storybook-addon-code-editor", "@storybook/addon-docs"],
	staticDirs: [
		...getCodeEditorStaticDirs(),
		"./static",
		...typePackages
			.filter(({ dir }) => existsSync(dir))
			.map(({ name, dir }) => ({ from: dir, to: name })),
	],
	framework: {
		name: "@storybook/react-vite",
		options: {},
	},
	features: {
		sidebarOnboardingChecklist: false,
	},
	viteFinal: async (config, options) => {
		if (process.env.SB_BASE) {
			config.base = process.env.SB_BASE;
		}
		const proxying =
			options.configType === "DEVELOPMENT" && !process.env.VITEST;
		const instanceAvailable = proxying && (await isInstanceAvailable());
		if (proxying && !instanceAvailable) {
			console.log(
				"[storybook] No instance reachable — NowForm/NowList stories will use fixture data.",
			);
		}
		config.define = {
			...config.define,
			__INSTANCE_AVAILABLE__: JSON.stringify(instanceAvailable),
			__TYPE_PACKAGE_FILES__: JSON.stringify(
				Object.fromEntries(
					typePackages.map(({ name, dir }) => [name, listDtsFiles(dir)]),
				),
			),
		};
		// The docs examples (./doc-examples.tsx) import this package by its
		// published name; alias those specifiers onto `src`. Normalised to the
		// array form first, since whatever Storybook has already put there may
		// be either shape.
		const existingAlias = config.resolve?.alias;
		config.resolve = {
			...config.resolve,
			alias: [
				...(Array.isArray(existingAlias)
					? existingAlias
					: Object.entries(existingAlias ?? {}).map(([find, replacement]) => ({
							find,
							replacement: replacement as string,
						}))),
				...examplesAlias(),
			],
		};
		// Layer the library's CSS exactly as tsup does for dist/, so stories
		// render the cascade consumers get. preview.css stays unlayered, like
		// an app's own CSS.
		config.css = {
			...config.css,
			postcss: {
				plugins: [
					wrapInLayer({
						name: "nui",
						dir: resolve(import.meta.dirname, "../src"),
					}),
				],
			},
		};
		// Dev-server-only: `storybook build` has no dev server to proxy through.
		// `@storybook/addon-vitest`'s interaction-test runner also reports
		// configType "DEVELOPMENT" (it reuses the same Vite config to spin up
		// its Playwright browser), so exclude it explicitly — tests never hit
		// a real instance and shouldn't wire up (or log) this proxy.
		if (proxying) {
			config.server = {
				...config.server,
				proxy: { ...config.server?.proxy, ...getInstanceProxyConfig() },
			};
		}
		return config;
	},
};

export default config;
