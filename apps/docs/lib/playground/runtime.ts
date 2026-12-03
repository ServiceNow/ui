import type { ComponentType } from "react";
import { type Transform, transform } from "sucrase";

export type Files = Record<string, string>;

export type LogLevel = "log" | "info" | "warn" | "error";
export type Log = { level: LogLevel; text: string };

/** The source URL prefix of user code, which tells its errors from the site's. */
export const SOURCE_URL = "nui-playground:///";

/** An error in the user's code, with the file it came from when known. */
export class PlaygroundError extends Error {
	constructor(
		message: string,
		readonly file?: string,
		readonly line?: number,
	) {
		super(message);
		this.name = "PlaygroundError";
	}
}

export type Build = {
	App: ComponentType;
	/** The contents of every CSS file the entry imports, in import order. */
	css: string[];
};

const RESOLVE_EXTENSIONS = [".tsx", ".ts", ".jsx", ".js", ".json", ".css"];

function transformsFor(path: string): Transform[] | undefined {
	if (path.endsWith(".tsx")) return ["typescript", "jsx", "imports"];
	// No "jsx" for .ts, so a generic arrow like `<T,>(x: T) => x` parses.
	if (path.endsWith(".ts")) return ["typescript", "imports"];
	if (path.endsWith(".jsx") || path.endsWith(".js")) return ["jsx", "imports"];
	return undefined;
}

/** Turns `./data` imported from `views/List.tsx` into `views/data.ts`, and `/data` into `data.ts`. */
export function resolveRelative(
	files: Files,
	from: string,
	specifier: string,
): string | undefined {
	const segments = specifier.startsWith("/")
		? []
		: from.split("/").slice(0, -1);
	for (const part of specifier.split("/")) {
		if (part === "..") segments.pop();
		else if (part !== "." && part !== "") segments.push(part);
	}
	const base = segments.join("/");
	const dir = base ? `${base}/` : "";
	const candidates = [
		base,
		...RESOLVE_EXTENSIONS.map((ext) => base + ext),
		...RESOLVE_EXTENSIONS.map((ext) => `${dir}index${ext}`),
	];
	return candidates.find((path) => Object.hasOwn(files, path));
}

/** Compiled output per source text, so an edit only recompiles its file. */
const compiled = new Map<string, string>();

function compile(path: string, source: string): string {
	const key = `${path}\0${source}`;
	const hit = compiled.get(key);
	if (hit !== undefined) return hit;
	try {
		const { code } = transform(source, {
			transforms: transformsFor(path) ?? [],
			jsxRuntime: "automatic",
			production: true,
			filePath: path,
		});
		if (compiled.size > 200) compiled.clear();
		compiled.set(key, code);
		return code;
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		// Sucrase ends parse errors with "(line:column)".
		const line = Number(message.match(/\((\d+):\d+\)\s*$/)?.[1]) || undefined;
		throw new PlaygroundError(message, path, line);
	}
}

/**
 * Runs `entry` and returns its default export. Relative imports resolve
 * between `files`. Any other import must be a key of `externals`.
 */
export function build(
	files: Files,
	entry: string,
	externals: (specifier: string) => unknown,
	console: Console,
): Build {
	const css: string[] = [];
	const cache = new Map<string, { exports: Record<string, unknown> }>();

	const load = (path: string) => {
		const cached = cache.get(path);
		if (cached) return cached.exports;
		const module = { exports: {} as Record<string, unknown> };
		cache.set(path, module);
		const source = files[path];

		if (path.endsWith(".css")) {
			css.push(source);
		} else if (path.endsWith(".json")) {
			try {
				module.exports = JSON.parse(source);
			} catch (error) {
				throw new PlaygroundError(String(error), path);
			}
		} else if (transformsFor(path)) {
			const code = compile(path, source);
			try {
				new Function(
					"require",
					"module",
					"exports",
					"console",
					`${code}\n//# sourceURL=${SOURCE_URL}${path}`,
				)(requireFrom(path), module, module.exports, console);
			} catch (error) {
				if (error instanceof PlaygroundError) throw error;
				throw new PlaygroundError(
					error instanceof Error ? error.message : String(error),
					path,
				);
			}
		} else {
			throw new PlaygroundError(`Can't import ${path}: unknown file type.`);
		}
		return module.exports;
	};

	const requireFrom = (from: string) => (specifier: string) => {
		if (specifier.startsWith(".") || specifier.startsWith("/")) {
			const path = resolveRelative(files, from, specifier);
			if (!path) {
				throw new PlaygroundError(
					`Can't find "${specifier}" (imported by ${from}).`,
					from,
				);
			}
			return load(path);
		}
		const external = externals(specifier);
		if (external === undefined) {
			throw new PlaygroundError(
				`"${specifier}" isn't available here. The playground can import react, react-dom, @servicenow/ui-react and @servicenow/ui-sdk.`,
				from,
			);
		}
		return external;
	};

	if (!Object.hasOwn(files, entry)) {
		throw new PlaygroundError(`The entry file ${entry} is missing.`);
	}
	const App = load(entry).default;
	// A function component, or an object one such as `memo(App)`.
	const renderable =
		typeof App === "function" ||
		(typeof App === "object" && App !== null && "$$typeof" in App);
	if (!renderable) {
		throw new PlaygroundError(
			`${entry} needs a default export: the component to render.`,
			entry,
		);
	}
	return { App: App as Build["App"], css };
}
