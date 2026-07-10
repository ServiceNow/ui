import { defineConfig } from "tsup";

export default defineConfig({
	entry: { app: "src/app.ts" },
	format: ["esm"],
	sourcemap: true,
	clean: true,
	// Resolve these from node_modules at runtime rather than bundling.
	external: [
		"@slack/bolt",
		"@servicenow/slack-components",
		"@servicenow/core-components",
		// now-sdk auth + its transitive deps resolve from node_modules at runtime.
		"@servicenow/sdk-cli",
		"@servicenow/sdk-cli/*",
	],
});
