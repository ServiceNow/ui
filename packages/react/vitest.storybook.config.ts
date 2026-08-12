/**
 * Storybook interaction-test project — runs every story's `play` function
 * (tagged "interaction") in a browser (Playwright/Chromium) via
 * @storybook/addon-vitest.
 *
 * Separate from the jsdom unit-test config (vitest.config.ts). Runs as part
 * of `pnpm test` (via test:interaction) and also standalone:
 *
 *     pnpm --filter @servicenow/react-components test:interaction
 *     pnpm --filter @servicenow/react-components test:interaction:watch
 *
 * Requires Chromium installed once:
 *
 *     pnpm --filter @servicenow/react-components exec playwright install chromium
 *
 * Note: since Storybook 10.3, @storybook/addon-vitest applies the preview.ts
 * project annotations (decorators, parameters, global CSS) automatically, so no
 * setup file / setProjectAnnotations call is needed here.
 */
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

const here = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
	plugins: [
		storybookTest({
			configDir: resolve(here, ".storybook"),
			tags: { include: ["interaction"] },
		}),
	],
	test: {
		name: "storybook",
		// Per-file test isolation spins up a fresh Chromium page/context for every
		// story file, which floods the Vite dev server with requests and leaks disk
		// space (deleted-but-open temp files) fast enough to exhaust CI runners on
		// longer runs — a known Vitest browser-mode issue (vitest-dev/vitest#9437).
		// Reusing one context avoids the leak; retry absorbs any residual flakiness.
		retry: 2,
		browser: {
			enabled: true,
			provider: playwright(),
			headless: process.env.HEADLESS !== "false",
			isolate: false,
			instances: [{ browser: "chromium" }],
		},
	},
});
