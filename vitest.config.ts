import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		projects: [
			"packages/core/vitest.config.ts",
			"packages/react/vitest.config.ts",
		],
		coverage: {
			provider: "istanbul",
			reporter: ["text", "json", "json-summary", "html", "lcov"],
			include: [
				"packages/core/src/**/*.ts",
				"packages/react/src/**/*.{ts,tsx}",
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
			],
		},
	},
});
