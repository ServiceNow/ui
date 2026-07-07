/**
 * Storybook interaction-test project — runs every story's `play` function as a
 * real test in a headless browser (Playwright/Chromium) via
 * @storybook/addon-vitest.
 *
 * This is DELIBERATELY separate from the jsdom unit-test project
 * (vitest.config.ts) and is NOT referenced by the root vitest.config.ts
 * `projects` array. That keeps `pnpm test` / `pnpm run ci` fast and
 * browser-free; the browser tests run only via their own command:
 *
 *     pnpm --filter @servicenow/react-components test:storybook
 *
 * Requires the Chromium browser to be installed once:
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
		browser: {
			enabled: true,
			provider: playwright(),
			headless: process.env.HEADLESS !== "false",
			instances: [{ browser: "chromium" }],
		},
	},
});
