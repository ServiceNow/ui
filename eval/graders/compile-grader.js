import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

/**
 * Deterministic compile gate.
 *
 * Writes the generated component to a scratch file and runs a real `vite build`
 * over it. The key move: `@servicenow/react-components` is aliased to the local
 * package `src/index.ts`, so generated code that does
 *   import { NowSchemaForm } from "@servicenow/react-components"
 * resolves against the un-published workspace package — no `npm publish`, no
 * registry, no `pnpm link`. React / Radix / other workspace packages stay
 * external (resolved from the react package's own node_modules) to keep the
 * gate fast; we only care that the code parses and that the library's public
 * entry resolves.
 *
 * Returns { pass: boolean, score: 0|100, errors: string[] }.
 */
export async function gradeCompile(
	componentTsx,
	{ slug, packageRoot, workDir },
) {
	const { build } = await import(
		resolve(packageRoot, "node_modules/vite/dist/node/index.js")
	).catch(() => import("vite"));

	const dir = join(workDir, slug);
	mkdirSync(dir, { recursive: true });
	const componentFile = join(dir, "Component.tsx");
	const entryFile = join(dir, "entry.tsx");
	writeFileSync(componentFile, componentTsx);
	// Reference every export so nothing is tree-shaken before resolution checks.
	writeFileSync(
		entryFile,
		`import * as __mod from "./Component.tsx";\nexport default __mod;\n`,
	);

	const libEntry = resolve(packageRoot, "src/index.ts");
	const errors = [];

	try {
		await build({
			root: dir,
			logLevel: "silent",
			resolve: {
				alias: { "@servicenow/react-components": libEntry },
			},
			build: {
				write: false,
				lib: { entry: entryFile, formats: ["es"], fileName: "out" },
				rollupOptions: {
					// Keep bare deps external; the react-components alias resolves to an
					// absolute path so it stays internal and its named exports get checked.
					external: (id) =>
						/^[^./]/.test(id) && !id.startsWith("@servicenow/react-components"),
					onwarn(warning, warn) {
						if (
							warning.code === "MISSING_EXPORT" ||
							warning.code === "UNRESOLVED_IMPORT"
						) {
							errors.push(`${warning.code}: ${warning.message}`);
						} else {
							warn(warning);
						}
					},
				},
			},
		});
	} catch (err) {
		errors.push(err.message.split("\n").slice(0, 6).join("\n"));
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}

	const pass = errors.length === 0;
	return { pass, score: pass ? 100 : 0, errors };
}
