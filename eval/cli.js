#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import config from "./config.js";
import { gradeComponent, loadPrompts, runEval } from "./runner.js";

function parseArgs(argv) {
	const opts = { _: [] };
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i];
		if (a.startsWith("--")) {
			const key = a.slice(2);
			const next = argv[i + 1];
			if (next && !next.startsWith("--")) {
				opts[key] = next;
				i++;
			} else {
				opts[key] = true;
			}
		} else {
			opts._.push(a);
		}
	}
	return opts;
}

const [command, ...rest] = process.argv.slice(2);
const opts = parseArgs(rest);
const suite = opts.suite || "react-components";
const skillConfig = config.skills[suite];

if (!skillConfig) {
	console.error(`Unknown suite: ${suite}`);
	process.exit(1);
}

const promptIds = opts.prompts
	? String(opts.prompts)
			.split(",")
			.map((n) => parseInt(n, 10))
	: null;

switch (command) {
	case "run": {
		await runEval(config, skillConfig, suite, {
			promptIds,
			dryRun: !!opts["dry-run"],
			baseline: opts.baseline,
			skipInteraction: !!opts["skip-interaction"],
			now: Date.now(),
		});
		break;
	}

	// Verify the deterministic graders (compile + interaction) against a local
	// component file — no LLM, no cost. Proves the un-published package resolves.
	case "grade-fixture": {
		const file = opts.file || opts._[0];
		if (!file) {
			console.error(
				"Usage: cli.js grade-fixture --file <component.tsx> [--prompt <id>]",
			);
			process.exit(1);
		}
		const componentTsx = readFileSync(resolve(file), "utf-8");
		const prompts = loadPrompts(config.suitesDir, suite, promptIds);
		const prompt = opts.prompt
			? prompts.find((p) => p.id === parseInt(opts.prompt, 10))
			: prompts[0];
		console.log(
			`Grading ${file} against prompt [${prompt.id}] ${prompt.name} (deterministic axes only)\n`,
		);
		const graded = await gradeComponent(
			componentTsx,
			prompt,
			config,
			skillConfig,
			{
				judgeClient: null,
				skipInteraction: !!opts["skip-interaction"],
			},
		);
		console.log(JSON.stringify(graded, null, 2));
		break;
	}

	default:
		console.log(`Usage:
  node cli.js run [--suite react-components] [--prompts 1,2] [--dry-run] [--baseline none] [--skip-interaction]
  node cli.js grade-fixture --file <component.tsx> [--prompt <id>] [--skip-interaction]`);
}
