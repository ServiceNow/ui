import { spawn } from "node:child_process";
import {
	mkdtempSync,
	readFileSync,
	rmdirSync,
	unlinkSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function sleep(ms) {
	return new Promise((r) => setTimeout(r, ms));
}

export class Semaphore {
	constructor(max) {
		this._max = max;
		this._active = 0;
		this._queue = [];
	}

	acquire() {
		if (this._active < this._max) {
			this._active++;
			return Promise.resolve();
		}
		return new Promise((resolve) => {
			this._queue.push(resolve);
		});
	}

	release() {
		this._active--;
		if (this._queue.length > 0) {
			this._active++;
			const next = this._queue.shift();
			next();
		}
	}
}

/**
 * LLM client that uses the `claude` CLI for generation.
 * Uses the user's existing Claude Code authentication — no API key needed.
 */
export class ClaudeCliClient {
	constructor(config) {
		this.model = config.model;
		this._sem = new Semaphore(config.maxConcurrency ?? 2);
	}

	async generate(systemPrompt, userPrompt) {
		await this._sem.acquire();
		const start = Date.now();

		// Write system prompt to a temp file to avoid CLI arg length limits
		const tmpDir = mkdtempSync(join(tmpdir(), "skills-eval-"));
		const sysPromptFile = join(tmpDir, "system-prompt.txt");
		writeFileSync(sysPromptFile, systemPrompt);

		try {
			let result = await this._runClaude(sysPromptFile, userPrompt);
			// Retry once if content is empty but tokens were generated (cold-cache CLI bug)
			if (!result.text && (result.usage?.output_tokens ?? 0) > 50) {
				console.log("    [cli] empty result with output tokens, retrying...");
				result = await this._runClaude(sysPromptFile, userPrompt);
			}
			return {
				content: result.text,
				usage: result.usage || {},
				latencyMs: Date.now() - start,
				model: this.model,
				cost: result.cost,
			};
		} finally {
			try {
				unlinkSync(sysPromptFile);
				rmdirSync(tmpDir);
			} catch (err) {
				console.warn(
					`Warning: failed to clean up temp files in ${tmpDir}: ${err.message}`,
				);
			}
			this._sem.release();
		}
	}

	_runClaude(sysPromptFile, userPrompt) {
		return new Promise((resolve, reject) => {
			const args = [
				"-p",
				"--output-format",
				"json",
				"--tools",
				"",
				"--no-session-persistence",
			];

			if (this.model) {
				args.push("--model", this.model);
			}

			args.push("--max-budget-usd", "2.50");

			args.push("--system-prompt", readFileSync(sysPromptFile, "utf8"));

			const proc = spawn("claude", args, { stdio: ["pipe", "pipe", "pipe"] });

			let stdout = "";
			let stderr = "";

			proc.stdout.on("data", (d) => {
				stdout += d;
			});
			proc.stderr.on("data", (d) => {
				stderr += d;
			});

			// Pipe the user prompt via stdin
			proc.stdin.write(userPrompt);
			proc.stdin.end();

			proc.on("close", (code) => {
				if (code !== 0 && !stdout) {
					reject(new Error(`claude CLI exited with code ${code}: ${stderr}`));
					return;
				}

				try {
					const json = JSON.parse(stdout);
					// claude CLI >= 2.1 emits `--output-format json` as an array of message events;
					// the final `type:"result"` element carries `.result`. Older CLIs returned a
					// single object. Support both.
					const obj = Array.isArray(json)
						? json.find((x) => x.type === "result") ||
							json[json.length - 1] ||
							{}
						: json;
					resolve({
						text: obj.result || "",
						usage: obj.usage || {},
						cost: obj.total_cost_usd || 0,
					});
				} catch (_e) {
					// Fallback: treat stdout as plain text
					resolve({ text: stdout.trim(), usage: {}, cost: 0 });
				}
			});

			proc.on("error", reject);
		});
	}
}

/**
 * LLM client that uses the Anthropic API directly.
 * Requires ANTHROPIC_API_KEY environment variable.
 */
export class ApiClient {
	constructor(config) {
		const Anthropic = config._anthropicSdk;
		this.client = new Anthropic({ apiKey: config.anthropicApiKey });
		this.model = config.model;
		this.temperature = config.temperature ?? 0.3;
		this.maxTokens = config.maxTokens ?? 64000;
		this._sem = new Semaphore(config.maxConcurrency ?? 3);
	}

	async generate(systemPrompt, userPrompt) {
		await this._sem.acquire();
		const start = Date.now();
		try {
			const response = await this._callWithRetry(systemPrompt, userPrompt);
			return {
				content: response.content[0].text,
				usage: response.usage,
				latencyMs: Date.now() - start,
				model: this.model,
			};
		} finally {
			this._sem.release();
		}
	}

	async _callWithRetry(system, user, retries = 3) {
		for (let i = 0; i < retries; i++) {
			try {
				return await this.client.messages.create({
					model: this.model,
					max_tokens: this.maxTokens,
					temperature: this.temperature,
					system,
					messages: [{ role: "user", content: user }],
				});
			} catch (e) {
				if (e.status === 429 && i < retries - 1) {
					const delay = 2 ** i * 1000;
					console.log(`    Rate limited, retrying in ${delay}ms...`);
					await sleep(delay);
					continue;
				}
				throw e;
			}
		}
	}
}

/**
 * Create the appropriate LLM client based on available configuration.
 * Prefers API key if set, falls back to claude CLI.
 */
export function createClient(config) {
	if (config.backend === "api") {
		if (!config.anthropicApiKey) {
			throw new Error("ANTHROPIC_API_KEY required for API backend");
		}
		return new ApiClient(config);
	}

	// Default: claude CLI
	return new ClaudeCliClient(config);
}
