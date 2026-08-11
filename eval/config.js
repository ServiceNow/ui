import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");

export default {
	backend: process.env.EVAL_BACKEND || "claude-cli",
	anthropicApiKey: process.env.ANTHROPIC_API_KEY,
	model: process.env.EVAL_MODEL || "claude-sonnet-5",
	judgeModel: process.env.EVAL_JUDGE_MODEL || "claude-sonnet-5",
	maxConcurrency: parseInt(process.env.EVAL_CONCURRENCY || "3", 10),
	temperature: 0.3,
	maxTokens: 8192,
	resultsDir: resolve(__dirname, "results"),
	suitesDir: resolve(__dirname, "suites"),
	rubricsDir: resolve(__dirname, "graders", "rubrics"),
	// Package under test — the un-published local library.
	packageRoot: resolve(repoRoot, "packages", "react"),
	workDir: resolve(__dirname, ".work"),
	skills: {
		"react-components": {
			mode: "generation",
			// The "skill" for this library is its agent authoring guide.
			skillPath: resolve(repoRoot, "AGENTS.md"),
			// Extra docs to fold into the system prompt (README etc.). null = none.
			referencesDir: null,
			rubric: "react-components.json",
			assertionsFile: "react-components-assertions.json",
			// Composite weights (must sum to 1). Mirrors karuna's generation formula.
			weights: { compile: 0.2, assertions: 0.3, interaction: 0.3, rubric: 0.2 },
		},
	},
};
