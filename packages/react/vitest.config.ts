import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
	resolve: {
		alias: {
			"@servicenow/ui-sdk": fileURLToPath(
				new URL("../sdk/src/index.ts", import.meta.url),
			),
		},
	},
	test: {
		// Worker threads start faster than the default child processes.
		pool: "threads",
		environment: "jsdom",
		globals: true,
		setupFiles: ["./src/test/setup.ts"],
		coverage: { provider: "istanbul" },
	},
});
