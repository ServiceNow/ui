import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		environment: "node",
		globals: true,
		coverage: {
			provider: "istanbul",
			reporter: ["text", "json", "json-summary", "html", "lcov"],
			include: ["src/**/*.ts"],
			exclude: [
				"src/**/*.test.ts",
				"src/__fixtures__/**",
				"src/index.ts",
				"src/glide/types.ts",
			],
		},
	},
});
