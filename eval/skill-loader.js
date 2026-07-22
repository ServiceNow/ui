import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const DEFAULT_PREAMBLE =
	"You are an expert AIUX widget developer. Follow the skill instructions below exactly.";

export function loadSkill(
	skillPath,
	referencesDir,
	{ preamble, skipHeaders } = {},
) {
	const skill = readFileSync(resolve(skillPath), "utf-8");

	const parts = skipHeaders
		? [preamble ?? DEFAULT_PREAMBLE, "", skill]
		: [preamble ?? DEFAULT_PREAMBLE, "", "# Skill", skill];

	if (referencesDir) {
		try {
			const refFiles = readdirSync(resolve(referencesDir))
				.filter((f) => f.endsWith(".md") && f !== "SKILL.md")
				.sort();

			if (refFiles.length) {
				if (!skipHeaders) parts.push("", "# Reference Documentation");
				for (const file of refFiles) {
					const content = readFileSync(
						join(resolve(referencesDir), file),
						"utf-8",
					);
					parts.push("", `## ${file}`, content);
				}
			}
		} catch {
			// references dir may not exist for some skills
		}
	}

	return parts.join("\n");
}

export function loadMultiSkill(entries, preamble) {
	return [
		preamble,
		...entries.map(
			(e) =>
				`# Skill: ${e.name}\n\n` +
				loadSkill(e.skillPath, e.referencesDir, {
					preamble: "",
					skipHeaders: true,
				}),
		),
	].join("\n\n---\n\n");
}
