import { defineConfig } from "tsup";

export default defineConfig({
	entry: { index: "src/index.ts" },
	format: ["esm"],
	dts: true,
	sourcemap: true,
	clean: true,
	external: ["@slack/bolt", "@slack/types", "@servicenow/core-components"],
});
