import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		projects: [
			"packages/sdk/vitest.config.ts",
			"packages/react/vitest.config.ts",
			"apps/docs/vitest.config.ts",
		],
		coverage: {
			provider: "istanbul",
			reporter: ["text", "json", "json-summary", "html", "lcov"],
			include: ["packages/sdk/src/**/*.ts", "packages/react/src/**/*.{ts,tsx}"],
			exclude: [
				/* Core */
				"packages/sdk/src/**/*.test.ts",
				"packages/sdk/src/__fixtures__/**",
				"packages/sdk/src/index.ts",
				"packages/sdk/src/glide/types.ts",
				/* React */
				"packages/react/src/**/*.test.{ts,tsx}",
				"packages/react/src/test/**",
				// Stories + their fixtures are exercised by the separate
				// Storybook browser project (test:interaction), not this jsdom run.
				"packages/react/src/**/*.stories.tsx",
				"packages/react/src/stories/**",
			],
		},
	},
});
