/**
 * Wrapper over the react package's Storybook interaction-test config. Adds the
 * one thing the eval needs: an alias so generated code importing
 * `@servicenow/react-components` resolves to the local, un-published package
 * source. Everything else (Playwright browser, preview annotations, tags filter)
 * is inherited from the package config unchanged.
 */
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { mergeConfig } from "vitest/config";
import base from "../../packages/react/vitest.storybook.config.ts";

const here = dirname(fileURLToPath(import.meta.url));
const libSrc = resolve(here, "../../packages/react/src/index.ts");

export default mergeConfig(base, {
	resolve: {
		alias: { "@servicenow/react-components": libSrc },
	},
	test: {
		// Fail fast: a component that never renders as expected shouldn't burn the
		// full default browser timeout before the eval sees a red interaction axis.
		testTimeout: 10_000,
	},
});
