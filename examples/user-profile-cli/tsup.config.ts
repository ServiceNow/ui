import { defineConfig } from "tsup";

export default defineConfig({
	entry: { cli: "src/cli.tsx" },
	format: ["esm"],
	sourcemap: true,
	clean: true,
	// Shebang so `./dist/cli.js` runs directly.
	banner: { js: "#!/usr/bin/env node" },
	// Resolve these from node_modules at runtime rather than bundling.
	external: [
		"react",
		"react/jsx-runtime",
		"ink",
		"ink-text-input",
		"@servicenow/ink-components",
		"@servicenow/core-components",
		// now-sdk auth + its transitive deps resolve from node_modules at runtime.
		"@servicenow/sdk-cli",
		"@servicenow/sdk-cli/*",
	],
});
