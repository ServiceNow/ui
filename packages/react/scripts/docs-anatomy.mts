#!/usr/bin/env tsx
/**
 * Renders each `docs/anatomy/<Component>.anatomy.ts` to
 * `docs/anatomy/<Component>.svg` and `docs/generated/<Component>.anatomy.generated.md`.
 */

import { readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Anatomy } from "../docs/anatomy/types.ts";
import { renderMarkdown } from "./anatomy/render-markdown.mts";
import { renderSvg } from "./anatomy/render-svg.mts";

const ANATOMY_DIR = "./docs/anatomy";
const GENERATED_DIR = "./docs/generated";
const DEFINITION = /^(\w+)\.anatomy\.ts$/;

const components = readdirSync(ANATOMY_DIR)
	.map((file) => file.match(DEFINITION)?.[1])
	.filter((name): name is string => Boolean(name))
	.sort();

for (const file of readdirSync(ANATOMY_DIR).filter((f) => f.endsWith(".svg"))) {
	if (!components.includes(file.replace(/\.svg$/, "")))
		rmSync(join(ANATOMY_DIR, file));
}
for (const file of readdirSync(GENERATED_DIR)) {
	const name = file.match(/^(\w+)\.anatomy\.generated\.md$/)?.[1];
	if (name && !components.includes(name)) rmSync(join(GENERATED_DIR, file));
}

for (const component of components) {
	const url = pathToFileURL(resolve(ANATOMY_DIR, `${component}.anatomy.ts`));
	const anatomy: Anatomy = (await import(url.href)).default;
	if (anatomy.component !== component) {
		throw new Error(
			`${component}.anatomy.ts defines "${anatomy.component}"; the names must match.`,
		);
	}
	writeFileSync(join(ANATOMY_DIR, `${component}.svg`), renderSvg(anatomy));
	writeFileSync(
		join(GENERATED_DIR, `${component}.anatomy.generated.md`),
		renderMarkdown(anatomy),
	);
	console.log(`✓ ${component} anatomy`);
}
