import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		projects: [
			"packages/core/vitest.config.ts",
			"packages/react/vitest.config.ts",
			"packages/slack/vitest.config.ts",
		],
		coverage: {
			provider: "istanbul",
			reporter: ["text", "json", "json-summary", "html", "lcov"],
			include: [
				"packages/core/src/**/*.ts",
				"packages/react/src/**/*.{ts,tsx}",
				"packages/slack/src/**/*.ts",
			],
			exclude: [
				/* Core */
				"packages/core/src/**/*.test.ts",
				"packages/core/src/__fixtures__/**",
				"packages/core/src/index.ts",
				"packages/core/src/glide/types.ts",
				/* React */
				"packages/react/src/**/*.test.{ts,tsx}",
				"packages/react/src/test/**",
				// Stories + their fixtures are exercised by the separate
				// Storybook browser project (test:interaction), not this jsdom run.
				"packages/react/src/**/*.stories.tsx",
				"packages/react/src/stories/**",
				/* Slack */
				"packages/slack/src/**/*.test.ts",
				"packages/slack/src/index.ts",
			],
		},
	},
});
