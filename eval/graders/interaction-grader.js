import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Functional grade: render the generated component in a real browser.
 *
 * Mirrors karuna's `--storybook` render pass, but goes further — instead of a
 * screenshot against stubs, it materializes a CSF3 story + an optional `play()`
 * assertion and runs it through the package's existing Storybook interaction
 * test setup (`vitest.storybook.config.ts` → @storybook/addon-vitest →
 * Playwright/Chromium). The generated component runs against the REAL local
 * `@servicenow/react-components` (aliased to src by the wrapper config), so the
 * signal is executable behaviour, not a judge's guess. No npm publish involved.
 *
 * Returns { pass, score: 0|100, ran, tests: {passed, failed}, failure }.
 */
export async function gradeInteraction(
	componentTsx,
	{ slug, packageRoot, play },
) {
	const evalDir = join(packageRoot, "src", "__eval__");
	const safeSlug = slug.replace(/[^a-z0-9-]/gi, "-");
	const componentFile = join(evalDir, `${safeSlug}.component.tsx`);
	const storyFile = join(evalDir, `${safeSlug}.stories.tsx`);

	mkdirSync(evalDir, { recursive: true });
	writeFileSync(componentFile, componentTsx);
	writeFileSync(storyFile, buildStory(safeSlug, play));

	const configPath = join(
		packageRoot,
		"..",
		"..",
		"eval",
		"harness",
		"vitest.eval.config.ts",
	);

	try {
		const res = spawnSync(
			"pnpm",
			[
				"exec",
				"vitest",
				"run",
				"--config",
				configPath,
				"--reporter=json",
				`src/__eval__/${safeSlug}.stories.tsx`,
			],
			{
				cwd: packageRoot,
				encoding: "utf-8",
				env: { ...process.env, HEADLESS: "true" },
			},
		);

		const json = parseVitestJson(res.stdout);
		if (!json) {
			// Never ran (build/config error, browser launch failure, etc.).
			return {
				pass: false,
				score: 0,
				ran: false,
				tests: { passed: 0, failed: 0 },
				failure: cleanError(res.stderr || res.stdout || ""),
			};
		}
		const passed = json.numPassedTests ?? 0;
		const failed = json.numFailedTests ?? 0;
		const pass = failed === 0 && passed > 0;
		return {
			pass,
			score: pass ? 100 : 0,
			ran: true,
			tests: { passed, failed },
			// Concise, human-readable reason on failure (empty when green).
			failure: pass ? "" : summarizeFailure(json),
		};
	} finally {
		rmSync(evalDir, { recursive: true, force: true });
	}
}

function buildStory(slug, play) {
	const playBlock = play
		? play
		: `// smoke: render only — passes if the component mounts without throwing
    await expect(canvasElement).toBeTruthy();`;
	return `import type { Meta, StoryObj } from "@storybook/react";
import { expect, within, userEvent, waitFor } from "storybook/test";
import * as Mod from "./${slug}.component";

const Comp: any = Mod.default ?? Object.values(Mod).find((v) => typeof v === "function");

const meta = {
  title: "eval/${slug}",
  component: Comp,
  tags: ["interaction"],
} satisfies Meta<any>;
export default meta;

export const Test: StoryObj<any> = {
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    ${playBlock}
  },
};
`;
}

function parseVitestJson(stdout) {
	if (!stdout) return null;
	// The JSON reporter emits one JSON object; find the outermost braces
	// (a vite dep-optimization log line can precede it).
	const start = stdout.indexOf("{");
	const end = stdout.lastIndexOf("}");
	if (start === -1 || end <= start) return null;
	try {
		return JSON.parse(stdout.slice(start, end + 1));
	} catch {
		return null;
	}
}

/**
 * Turn the vitest JSON report into one concise, actionable line.
 *
 * Two failure shapes come back from the Storybook browser runner:
 *  - Component threw during render -> failureMessages[0] carries the real error
 *    (e.g. "TypeError: ... at inferColumns (NowList.tsx:1372)"). Surface the
 *    message plus the first app-code frame.
 *  - A play() assertion failed (element not found / timeout) -> Storybook masks
 *    it as "STACK_TRACE_ERROR". Label that plainly and point at the play line.
 */
function summarizeFailure(json) {
	const failing = (json.testResults ?? [])
		.flatMap((tr) => tr.assertionResults ?? [])
		.filter((a) => a.status === "failed");
	if (!failing.length) return "interaction test failed (no assertion detail)";

	const raw =
		(failing[0].failureMessages && failing[0].failureMessages[0]) || "";
	const lines = stripAnsi(raw)
		.split("\n")
		.map((l) => l.trim());
	const appFrame = firstAppFrame(lines);

	const masked = lines.some((l) => /(^|:\s*)STACK_TRACE_ERROR$/.test(l));
	if (masked) {
		return trim(
			`play() assertion failed — expected element not found or the component did not render as expected${appFrame ? ` (${appFrame})` : ""}`,
		);
	}

	const message =
		lines.find((l) => l && !l.startsWith("at ") && !/^https?:/.test(l)) ||
		"interaction test failed";
	return trim(`${message}${appFrame ? ` — ${appFrame}` : ""}`);
}

/** First stack frame pointing at app/library source (not node_modules/storybook deps). */
function firstAppFrame(lines) {
	for (const l of lines) {
		if (!l.startsWith("at ")) continue;
		if (l.includes("/node_modules/") || l.includes("/.cache/")) continue;
		const m = l.match(/at\s+(\S+)\s+\(?.*?\/(src\/[^):]+|[^/):]+\.tsx?):(\d+)/);
		if (m) return `${m[1]} at ${m[2]}:${m[3]}`;
	}
	return null;
}

function cleanError(text) {
	if (!text) return "unknown error";
	const stripped = stripAnsi(text);
	const line = stripped
		.split("\n")
		.map((l) => l.trim())
		.find((l) => l && !l.startsWith("at ") && !/^https?:/.test(l));
	return trim(line || stripped.split("\n")[0] || "unknown error");
}

function stripAnsi(s) {
	// ANSI SGR sequences. ESC (char 27) is built at runtime so no control
	// character appears in a regex literal (Biome noControlCharactersInRegex).
	const esc = String.fromCharCode(27);
	return s.replace(new RegExp(`${esc}\\[[0-9;]*m`, "g"), "");
}

function trim(s) {
	return s.slice(0, 500);
}
