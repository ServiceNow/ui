/**
 * Collects the playground's built-in templates into generated/playground.json.
 * Each folder under playground/ is one template: a meta.json
 * ({ title, description, order }) plus its files, with App.tsx as the entry.
 */
import {
	mkdirSync,
	readdirSync,
	readFileSync,
	statSync,
	writeFileSync,
} from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const appDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const templatesDir = resolve(appDir, "playground");
const ENTRY = "App.tsx";

function filesIn(dir) {
	const files = {};
	const walk = (current) => {
		for (const name of readdirSync(current).sort()) {
			const path = resolve(current, name);
			if (name.startsWith(".")) continue;
			if (statSync(path).isDirectory()) walk(path);
			else if (name !== "meta.json") {
				files[relative(dir, path)] = readFileSync(path, "utf8");
			}
		}
	};
	walk(dir);
	return files;
}

const templates = readdirSync(templatesDir)
	.filter(
		(slug) =>
			!slug.startsWith(".") &&
			statSync(resolve(templatesDir, slug)).isDirectory(),
	)
	.map((slug) => {
		const dir = resolve(templatesDir, slug);
		const meta = JSON.parse(readFileSync(resolve(dir, "meta.json"), "utf8"));
		const files = filesIn(dir);
		if (!files[ENTRY]) throw new Error(`playground/${slug}: missing ${ENTRY}`);
		return { slug, entry: ENTRY, ...meta, files };
	})
	.sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity))
	.map(({ order: _, ...template }) => template);

mkdirSync(resolve(appDir, "generated"), { recursive: true });
writeFileSync(
	resolve(appDir, "generated/playground.json"),
	`${JSON.stringify(templates, null, "\t")}\n`,
);
console.log(`sync-playground: wrote ${templates.length} template(s).`);
