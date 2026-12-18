import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		// Worker threads start faster than the default child processes.
		pool: "threads",
		environment: "node",
		globals: true,
		coverage: { provider: "istanbul" },
	},
});
