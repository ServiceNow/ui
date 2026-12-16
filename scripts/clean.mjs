/**
 * Remove every untracked and ignored file, like `git clean -fxd`, but keep
 * the local-only paths listed in `.git/info/exclude`.
 *
 * On macOS, `git clean` can fail on a very large `node_modules` with
 * "Directory not empty", so Node deletes each `node_modules` first.
 */

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { basename } from "node:path";

function git(args, options = {}) {
	const result = spawnSync("git", args, { encoding: "utf8", ...options });
	if (result.error) {
		console.error(`clean: could not run git: ${result.error.message}`);
		process.exit(1);
	}
	return result;
}

function gitOutput(args) {
	const result = git(args, { maxBuffer: Number.POSITIVE_INFINITY });
	if (result.status !== 0) {
		process.stderr.write(result.stderr);
		process.exit(1);
	}
	return result.stdout;
}

function ignoredDirectories(excludeArgs) {
	return gitOutput([
		"ls-files",
		"--others",
		"--ignored",
		"--directory",
		"-z",
		...excludeArgs,
	])
		.split("\0")
		.filter(Boolean);
}

const localExcludeFile = gitOutput([
	"rev-parse",
	"--git-path",
	"info/exclude",
]).trim();

const localOnlyPatterns = existsSync(localExcludeFile)
	? readFileSync(localExcludeFile, "utf8")
			.split("\n")
			.map((line) => line.replace(/\r$/, ""))
			.filter((line) => line.trim() !== "" && !line.startsWith("#"))
	: [];

const localOnlyPaths = existsSync(localExcludeFile)
	? ignoredDirectories([`--exclude-from=${localExcludeFile}`])
	: [];

const isWithin = (path, dir) =>
	path === dir || (dir.endsWith("/") && path.startsWith(dir));

const overlapsLocalOnly = (dir) =>
	localOnlyPaths.some((kept) => isWithin(dir, kept) || isWithin(kept, dir));

const nodeModules = ignoredDirectories(["--exclude-standard"]).filter(
	(path) => basename(path) === "node_modules" && !overlapsLocalOnly(path),
);

for (const dir of nodeModules) {
	console.log(`Removing ${dir}`);
	rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
}

const keepLocalOnly = localOnlyPatterns.flatMap((pattern) => ["-e", pattern]);
const { status } = git(["clean", "-fxd", ...keepLocalOnly], {
	stdio: "inherit",
});
process.exit(status ?? 1);
