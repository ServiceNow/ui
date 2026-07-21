import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { extractCode } from "./code-extractor.js";
import { gradeAssertions } from "./graders/assertion-grader.js";
import { gradeCompile } from "./graders/compile-grader.js";
import { gradeInteraction } from "./graders/interaction-grader.js";
import { gradeWithRubric, loadRubric } from "./graders/rubric-grader.js";
import { createClient } from "./llm-client.js";
import { loadSkill } from "./skill-loader.js";

const GENERATION_PREAMBLE = `IMPORTANT: This is a single-turn evaluation. There is no planning phase, no tool calls, and no follow-up. Output only the finished code — a single React component in one fenced \`\`\`tsx code block. Do not describe what you will do.\n\n`;

const BASELINE_SYSTEM_PROMPT =
	"You are an expert React developer. Complete the task to the best of your ability.";

function slugify(prompt) {
	return `${prompt.id}-${prompt.name}`
		.replace(/[^a-z0-9-]/gi, "-")
		.toLowerCase();
}

export function loadPrompts(suitesDir, suite, promptIds) {
	const path = resolve(suitesDir, suite, "prompts.json");
	const { prompts } = JSON.parse(readFileSync(path, "utf-8"));
	if (!promptIds) return prompts;
	const set = new Set(promptIds);
	return prompts.filter((p) => set.has(p.id));
}

/**
 * Grade one already-materialized component (no LLM). Used both by the live
 * pipeline and by `grade-fixture` to verify the deterministic graders.
 */
export async function gradeComponent(
	componentTsx,
	prompt,
	config,
	skillConfig,
	{ judgeClient, skipInteraction } = {},
) {
	const slug = slugify(prompt);
	const rubric = skillConfig.rubric
		? loadRubric(config.rubricsDir, skillConfig.rubric)
		: null;
	const assertionsDef = skillConfig.assertionsFile
		? JSON.parse(
				readFileSync(
					resolve(config.rubricsDir, skillConfig.assertionsFile),
					"utf-8",
				),
			)
		: null;

	const compile = await gradeCompile(componentTsx, {
		slug,
		packageRoot: config.packageRoot,
		workDir: config.workDir,
	});

	const interaction = skipInteraction
		? {
				pass: false,
				score: 0,
				ran: false,
				tests: { passed: 0, failed: 0 },
				failure: "skipped (--skip-interaction)",
			}
		: await gradeInteraction(componentTsx, {
				slug,
				packageRoot: config.packageRoot,
				play: prompt.play,
			});

	let assertions = null;
	if (judgeClient && (assertionsDef || prompt.assertions?.length)) {
		const all = [
			...(assertionsDef?.assertions ?? []),
			...(prompt.assertions ?? []),
		];
		assertions = await gradeAssertions(
			judgeClient,
			componentTsx,
			all,
			prompt.name,
		);
	}

	let rubricGrade = null;
	if (judgeClient && rubric) {
		rubricGrade = await gradeWithRubric(
			judgeClient,
			componentTsx,
			rubric,
			"generation",
		);
	}

	const w = skillConfig.weights;
	const assertionScore = assertions
		? Math.round((assertions.passRate ?? 0) * 100)
		: null;
	const rubricScore = rubricGrade?.totalScore ?? null;

	// Composite over whichever axes were graded (renormalize weights over present axes).
	const axes = [
		["compile", compile.score],
		["interaction", skipInteraction ? null : interaction.score],
		["assertions", assertionScore],
		["rubric", rubricScore],
	].filter(([, v]) => v != null);
	const totalW = axes.reduce((s, [k]) => s + w[k], 0);
	const composite = totalW
		? Math.round(axes.reduce((s, [k, v]) => s + w[k] * v, 0) / totalW)
		: 0;

	return {
		promptId: prompt.id,
		promptName: prompt.name,
		compile,
		interaction,
		assertions,
		rubricGrade,
		scores: {
			compile: compile.score,
			interaction: skipInteraction ? null : interaction.score,
			assertions: assertionScore,
			rubric: rubricScore,
		},
		compositeScore: composite,
	};
}

export async function runEval(config, skillConfig, suiteName, options = {}) {
	const prompts = loadPrompts(config.suitesDir, suiteName, options.promptIds);
	if (!prompts.length) {
		console.log(`No prompts for suite ${suiteName}`);
		return null;
	}

	if (options.dryRun) {
		console.log(`\nDRY RUN — suite "${suiteName}" (${prompts.length} prompts)`);
		console.log(`  skill: ${skillConfig.skillPath}`);
		console.log(`  weights: ${JSON.stringify(skillConfig.weights)}`);
		for (const p of prompts) {
			console.log(
				`  [${p.id}] ${p.name} (${p.difficulty}) — ${p.assertions?.length ?? 0} assertions, play: ${p.play ? "yes" : "smoke"}`,
			);
		}
		return null;
	}

	const skill =
		options.baseline === "none"
			? BASELINE_SYSTEM_PROMPT
			: loadSkill(skillConfig.skillPath, skillConfig.referencesDir, {
					preamble:
						"You are an expert React developer building with @servicenow/react-components. Follow the guide below exactly.",
				});

	const llmClient = createClient({ ...config, model: config.model });
	const judgeClient = createClient({ ...config, model: config.judgeModel });

	const results = [];
	for (const prompt of prompts) {
		console.log(`\n[${prompt.id}] ${prompt.name} — generating...`);
		const gen = await llmClient.generate(
			skill,
			GENERATION_PREAMBLE + prompt.text,
		);
		const { componentTsx } = extractCode(gen.content);
		if (!componentTsx) {
			console.log(`  extraction failed`);
			results.push({
				promptId: prompt.id,
				promptName: prompt.name,
				error: "no-code",
				compositeScore: 0,
				rawResponse: gen.content,
			});
			continue;
		}
		const graded = await gradeComponent(
			componentTsx,
			prompt,
			config,
			skillConfig,
			{
				judgeClient,
				skipInteraction: options.skipInteraction,
			},
		);
		graded.code = componentTsx;
		results.push(graded);
		console.log(
			`  composite: ${graded.compositeScore} | ${JSON.stringify(graded.scores)}`,
		);
	}

	const avg = Math.round(
		results.reduce((s, r) => s + (r.compositeScore ?? 0), 0) / results.length,
	);
	const runId = `${suiteName}_${config.model}_${options.now ?? "run"}`;
	mkdirSync(config.resultsDir, { recursive: true });
	const outPath = join(config.resultsDir, `${runId}.json`);
	writeFileSync(
		outPath,
		JSON.stringify(
			{ runId, suite: suiteName, avgComposite: avg, results },
			null,
			2,
		),
	);
	console.log(`\n  Avg composite: ${avg}`);
	console.log(`  Results: ${outPath}`);
	return { runId, avgComposite: avg, results };
}
