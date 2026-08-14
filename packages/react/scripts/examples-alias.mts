/**
 * Vite aliases mapping the public `@servicenow/react-components/*` specifiers
 * onto this package's own `src`.
 *
 * The files in `examples/` are what a consumer writes, so they import the
 * published package name — which Vite can't resolve from inside the package
 * itself. `examples/tsconfig.json` already carries exactly that map so the
 * examples typecheck against the working tree (`docs:typecheck`); it's read
 * here rather than restated, so a new entry point only has to be declared
 * once.
 *
 * Consumed by `.storybook/main.ts`, so the docs pages can render each example
 * above the snippet they already quote (see .storybook/doc-examples.tsx).
 */
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const EXAMPLES_DIR = resolve(
	dirname(fileURLToPath(import.meta.url)),
	"../examples",
);

function escapeRegExp(value: string): string {
	return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function examplesAlias(): Array<{ find: RegExp; replacement: string }> {
	const configPath = resolve(EXAMPLES_DIR, "tsconfig.json");
	// `readConfigFile` rather than `JSON.parse` — the file is JSONC (it carries
	// a comment explaining the map).
	const { config, error } = ts.readConfigFile(configPath, ts.sys.readFile);
	if (error) {
		throw new Error(
			`Cannot read ${configPath}: ${ts.flattenDiagnosticMessageText(error.messageText, " ")}`,
		);
	}

	const paths: Record<string, string[]> = config?.compilerOptions?.paths ?? {};

	return (
		Object.entries(paths)
			// Longest pattern first: Vite takes the first alias that matches, and
			// `@servicenow/react-components/*` matches `.../hooks/useGlideForm`
			// too — the more specific entry has to be tried before it.
			.sort(([a], [b]) => b.length - a.length)
			.map(([pattern, targets]) => ({
				find: new RegExp(`^${escapeRegExp(pattern).replace("\\*", "(.*)")}$`),
				// Targets are relative to the tsconfig that declares them.
				replacement: resolve(EXAMPLES_DIR, targets[0]).replace("*", "$1"),
			}))
	);
}
