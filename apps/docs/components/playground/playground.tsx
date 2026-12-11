"use client";

import {
	type CSSProperties,
	type Dispatch,
	type RefObject,
	type SetStateAction,
	useEffect,
	useEffectEvent,
	useMemo,
	useRef,
	useState,
} from "react";
import builtIns from "@/generated/playground.json";
import docExamples from "@/generated/playground-examples.json";
import { track } from "@/lib/analytics";
import { resolveExternal } from "@/lib/playground/modules";
import {
	type Build,
	build,
	type Files,
	type Log,
	type LogLevel,
	PlaygroundError,
	SOURCE_URL,
} from "@/lib/playground/runtime";
import { EXAMPLE, MINE, templateInfo } from "@/lib/playground/template-info";
import { useMountEffect } from "@/lib/use-mount-effect";
import { useResetAfter } from "@/lib/use-reset-after";
import { CodeEditor } from "./code-editor";
import { ErrorPanel, PreviewBoundary } from "./preview";
import { type SelectGroup, ToolbarSelect } from "./toolbar-select";

type Template = {
	slug: string;
	title: string;
	description: string;
	entry: string;
	files: Files;
};

const BUILT_IN = builtIns as unknown as Template[];
type Density = "normal" | "comfy" | "cozy";
const DENSITY_GROUPS: SelectGroup[] = [
	{
		options: [
			{ value: "normal", label: "Normal" },
			{ value: "comfy", label: "Comfy" },
			{ value: "cozy", label: "Cozy" },
		],
	},
];
const FILE_NAME = /^[\w-]+(\/[\w-]+)*\.(tsx|ts|jsx|js|css|json)$/;
const MAX_LOGS = 200;
const ENTRY = "App.tsx";
const STORAGE_KEY = "ui-playground-templates";

const BLANK: Files = {
	[ENTRY]: `import { Button, Card, CardBody } from "@servicenow/ui-react";
import { useState } from "react";

export default function App() {
	const [count, setCount] = useState(0);

	return (
		<Card>
			<CardBody>
				<Button onClick={() => setCount(count + 1)}>
					Clicked {count} times
				</Button>
			</CardBody>
		</Card>
	);
}
`,
};

/** A docs example, opened from its page's "Open in Playground" button. */
function exampleTemplate(name: string | null): Template | null {
	const code = name && (docExamples as Record<string, string>)[name];
	if (typeof code !== "string") return null;
	return {
		slug: `${EXAMPLE}${name}`,
		title: `${name} example`,
		description: `The ${name} example from the docs.`,
		entry: ENTRY,
		files: { [ENTRY]: code },
	};
}

const MAX_MESSAGE = 300;

/** Build errors in edited code are mostly mid-typing, so only unedited ones count. */
function reportError(
	stage: "build" | "render",
	message: string,
	{ slug, edited }: { slug: string; edited: boolean },
) {
	if (stage === "build" && edited) return;
	track("playground_error", {
		...templateInfo(slug),
		stage,
		message: edited ? undefined : message.slice(0, MAX_MESSAGE),
	});
}

/** Your templates live in this browser only. */
function loadMine(): Template[] {
	try {
		const list = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
		return Array.isArray(list)
			? list.filter(
					(t) =>
						typeof t?.slug === "string" &&
						typeof t.title === "string" &&
						typeof t.files?.[t.entry] === "string",
				)
			: [];
	} catch {
		return [];
	}
}

function saveMine(templates: Template[]) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
	} catch {
		// Storage is blocked or full: the templates last until the tab closes.
	}
}

function format(value: unknown): string {
	if (typeof value === "string") return value;
	if (value instanceof Error) return `${value.name}: ${value.message}`;
	if (value === undefined || typeof value === "function") return String(value);
	try {
		return JSON.stringify(value, null, 2) ?? String(value);
	} catch {
		return String(value);
	}
}

/** `example` and `template` come from the URL and pick what opens first. */
export default function Playground({
	example,
	template: requested,
}: {
	example: string | null;
	template: string | null;
}) {
	const [mine, setMine] = useState(loadMine);
	const [docExample] = useState(() => exampleTemplate(example));
	const fixed = docExample ? [docExample, ...BUILT_IN] : BUILT_IN;
	const [slug, setSlug] = useState(() => {
		if (docExample) return docExample.slug;
		return [...BUILT_IN, ...mine].some((t) => t.slug === requested)
			? (requested as string)
			: BUILT_IN[0].slug;
	});
	const own = mine.find((t) => t.slug === slug);
	const template = own ?? fixed.find((t) => t.slug === slug) ?? BUILT_IN[0];
	// Edits to a built-in template stay in memory until Reset. Your own
	// templates save every edit.
	const [edits, setEdits] = useState<Record<string, Files>>({});
	const files = own ? own.files : (edits[slug] ?? template.files);
	const edited = Boolean(own || edits[slug]);
	const [activeFile, setActiveFile] = useState(template.entry);
	const [confirmDelete, setConfirmDelete] = useResetAfter(3000);
	const [density, setDensity] = useState<Density>("normal");
	const [split, setSplit] = useState(50);
	const panes = useRef<HTMLDivElement>(null);
	const [logs, setLogs] = useState<Log[]>([]);
	const [result, setResult] = useState<{
		build: Build | null;
		error: PlaygroundError | null;
		id: number;
	}>({ build: null, error: null, id: 0 });

	// Not on mount: the list just came from storage, and another tab may have
	// saved since.
	const loaded = useRef(mine);
	useEffect(() => {
		if (mine !== loaded.current) saveMine(mine);
	}, [mine]);

	useMountEffect(() => {
		track("template_opened", {
			...templateInfo(slug),
			source: docExample || requested === slug ? "link" : "default",
		});
	});

	const onBuildError = useEffectEvent((message: string) =>
		reportError("build", message, { slug, edited }),
	);

	const groups: SelectGroup[] = [
		...(docExample
			? [
					{
						label: "From the docs",
						options: [{ value: docExample.slug, label: docExample.title }],
					},
				]
			: []),
		{
			label: "Built-in",
			options: BUILT_IN.map((t) => ({ value: t.slug, label: t.title })),
		},
		...(mine.length
			? [
					{
						label: "My templates",
						options: mine.map((t) => ({ value: t.slug, label: t.title })),
					},
				]
			: []),
	];

	// The browser console, with these four also shown in the panel. Deferred,
	// as a component may log while it renders.
	const userConsole = useMemo(() => {
		const write =
			(level: LogLevel) =>
			(...args: unknown[]) => {
				console[level](...args);
				const text = args.map(format).join(" ");
				queueMicrotask(() =>
					setLogs((prev) => [...prev, { level, text }].slice(-MAX_LOGS)),
				);
			};
		return Object.assign(Object.create(console) as Console, {
			log: write("log"),
			info: write("info"),
			warn: write("warn"),
			error: write("error"),
		});
	}, []);

	// Rebuild shortly after typing stops. A failed build keeps the last
	// working preview on screen under the error.
	useEffect(() => {
		const timer = setTimeout(() => {
			try {
				const next = build(files, template.entry, resolveExternal, userConsole);
				setResult((prev) => ({ build: next, error: null, id: prev.id + 1 }));
			} catch (error) {
				const failure =
					error instanceof PlaygroundError
						? error
						: new PlaygroundError(String(error));
				setResult((prev) => ({ ...prev, error: failure }));
				onBuildError(failure.message);
			}
		}, 250);
		return () => clearTimeout(timer);
	}, [files, template.entry, userConsole]);

	// Errors thrown later by the user's code, e.g. in a click handler.
	useEffect(() => {
		const fromPlayground = (error: unknown) =>
			error instanceof Error && error.stack?.includes(SOURCE_URL);
		const onError = (event: ErrorEvent) => {
			if (!fromPlayground(event.error)) return;
			event.preventDefault();
			userConsole.error(event.error);
		};
		const onRejection = (event: PromiseRejectionEvent) => {
			if (!fromPlayground(event.reason)) return;
			event.preventDefault();
			userConsole.error(event.reason);
		};
		window.addEventListener("error", onError);
		window.addEventListener("unhandledrejection", onRejection);
		return () => {
			window.removeEventListener("error", onError);
			window.removeEventListener("unhandledrejection", onRejection);
		};
	}, [userConsole]);

	// On <html> as well, because menus and dialogs render into <body>.
	useEffect(() => {
		const html = document.documentElement;
		const previous = html.dataset.density;
		if (density === "normal") delete html.dataset.density;
		else html.dataset.density = density;
		return () => {
			if (previous) html.dataset.density = previous;
			else delete html.dataset.density;
		};
	}, [density]);

	const selectTemplate = (next: string) => {
		setSlug(next);
		setActiveFile(
			[...fixed, ...mine].find((t) => t.slug === next)?.entry ?? ENTRY,
		);
		setConfirmDelete(false);
		setLogs([]);
		const url = new URL(window.location.href);
		url.searchParams.delete("template");
		url.searchParams.delete("example");
		if (next.startsWith(EXAMPLE))
			url.searchParams.set("example", next.slice(EXAMPLE.length));
		else url.searchParams.set("template", next);
		window.history.replaceState(null, "", url);
	};

	const uniqueTitle = (base: string) => {
		const taken = new Set(mine.map((t) => t.title));
		let title = base;
		for (let n = 2; taken.has(title); n++) title = `${base} ${n}`;
		return title;
	};

	const addTemplate = (title: string, from: Files) => {
		const created: Template = {
			slug: `${MINE}${Date.now().toString(36)}`,
			title: uniqueTitle(title),
			description: "",
			entry: ENTRY,
			files: { ...from },
		};
		setMine((prev) => [...prev, created]);
		selectTemplate(created.slug);
	};

	const updateMine = (update: (t: Template) => Template) =>
		setMine((prev) => prev.map((t) => (t.slug === slug ? update(t) : t)));

	const updateFiles = (update: (current: Files) => Files) => {
		if (own) updateMine((t) => ({ ...t, files: update(t.files) }));
		else setEdits((prev) => ({ ...prev, [slug]: update(prev[slug] ?? files) }));
	};

	const reset = () => {
		setEdits(({ [slug]: _, ...rest }) => rest);
		setActiveFile(template.entry);
		setLogs([]);
	};

	const deleteTemplate = () => {
		setMine((prev) => prev.filter((t) => t.slug !== slug));
		selectTemplate(BUILT_IN[0].slug);
	};

	const deleteFile = (path: string) => {
		updateFiles(({ [path]: _, ...rest }) => rest);
		if (activeFile === path) setActiveFile(template.entry);
	};

	const App = result.build?.App;
	// Memoized, so a log written while it renders doesn't render it again.
	const preview = useMemo(
		() =>
			App && (
				<PreviewBoundary
					key={result.id}
					onError={(error) => {
						userConsole.error(error);
						reportError("render", error.message, { slug, edited });
					}}
				>
					<App />
				</PreviewBoundary>
			),
		[App, result.id, userConsole, slug, edited],
	);

	return (
		<div className="ds-docs-pg">
			<div className="ds-docs-pg-toolbar">
				<ToolbarSelect
					label="Template"
					value={slug}
					onChange={(next) => {
						selectTemplate(next);
						track("template_opened", { ...templateInfo(next), source: "menu" });
					}}
					groups={groups}
				/>
				{own ? (
					<div className="ds-docs-pg-description ds-docs-pg-name">
						<input
							aria-label="Template name"
							value={own.title}
							onChange={(event) =>
								updateMine((t) => ({ ...t, title: event.target.value }))
							}
							onBlur={() =>
								own.title.trim() === "" &&
								updateMine((t) => ({ ...t, title: uniqueTitle("Untitled") }))
							}
						/>
						<button
							type="button"
							className="ds-docs-pg-button"
							data-danger={confirmDelete || undefined}
							onClick={() =>
								confirmDelete ? deleteTemplate() : setConfirmDelete(true)
							}
							onBlur={() => setConfirmDelete(false)}
						>
							{confirmDelete ? "Click again to delete" : "Delete"}
						</button>
					</div>
				) : (
					<p className="ds-docs-pg-description">{template.description}</p>
				)}
				<ToolbarSelect
					label="Density"
					value={density}
					onChange={(next) => setDensity(next as Density)}
					groups={DENSITY_GROUPS}
				/>
				<button
					type="button"
					className="ds-docs-pg-button"
					onClick={() => {
						addTemplate("Untitled", BLANK);
						track("template_created", { from: "blank" });
					}}
				>
					New
				</button>
				<button
					type="button"
					className="ds-docs-pg-button"
					aria-label="Clone into a new template"
					title="Clone into a new template"
					onClick={() => {
						addTemplate(`${template.title} copy`, files);
						track("template_created", { from: "clone", ...templateInfo(slug) });
					}}
				>
					Clone
				</button>
				{!own && (
					<button
						type="button"
						className="ds-docs-pg-button"
						onClick={reset}
						disabled={!edits[slug]}
					>
						Reset
					</button>
				)}
			</div>

			<div
				ref={panes}
				className="ds-docs-pg-panes"
				style={{ "--pg-split": `${split}%` } as CSSProperties}
			>
				<section className="ds-docs-pg-code" aria-label="Code">
					<FileTabs
						files={files}
						entry={template.entry}
						active={activeFile}
						onSelect={setActiveFile}
						onDelete={deleteFile}
						onAdd={(path) => {
							updateFiles((current) => ({ ...current, [path]: starter(path) }));
							setActiveFile(path);
						}}
					/>
					<CodeEditor
						files={files}
						path={activeFile}
						label={`Code for ${activeFile}`}
						onChange={(path, code) =>
							updateFiles((current) => ({ ...current, [path]: code }))
						}
					/>
				</section>

				<Splitter value={split} onChange={setSplit} panes={panes} />

				<section className="ds-docs-pg-output" aria-label="Preview">
					{result.error && (
						<ErrorPanel
							title={
								result.error.file
									? `Error in ${result.error.file}${result.error.line ? `:${result.error.line}` : ""}`
									: "Error"
							}
						>
							{result.error.message}
						</ErrorPanel>
					)}
					<div className="ds-docs-pg-preview">
						{result.build?.css.map((sheet, i) => (
							<style key={i}>{sheet}</style>
						))}
						{preview}
					</div>
					<Console logs={logs} onClear={() => setLogs([])} />
				</section>
			</div>
		</div>
	);
}

function starter(path: string) {
	if (path.endsWith(".css")) return "";
	if (path.endsWith(".json")) return "{}\n";
	return "export {};\n";
}

function FileTabs({
	files,
	entry,
	active,
	onSelect,
	onDelete,
	onAdd,
}: {
	files: Files;
	entry: string;
	active: string;
	onSelect: (path: string) => void;
	onDelete: (path: string) => void;
	onAdd: (path: string) => void;
}) {
	const [adding, setAdding] = useState(false);
	const [name, setName] = useState("");
	const input = useRef<HTMLInputElement>(null);
	const paths = [
		entry,
		...Object.keys(files)
			.filter((p) => p !== entry)
			.sort(),
	];
	const invalid =
		name !== "" && (!FILE_NAME.test(name) || Object.hasOwn(files, name));

	useEffect(() => {
		if (adding) input.current?.focus();
	}, [adding]);

	const close = () => {
		setAdding(false);
		setName("");
	};

	return (
		<div className="ds-docs-pg-tabs">
			{paths.map((path) => (
				<div
					key={path}
					className="ds-docs-pg-tab"
					data-active={path === active || undefined}
				>
					<button
						type="button"
						aria-pressed={path === active}
						onClick={() => onSelect(path)}
					>
						{path}
					</button>
					{path !== entry && (
						<button
							type="button"
							className="ds-docs-pg-tab-delete"
							aria-label={`Delete ${path}`}
							onClick={() => onDelete(path)}
						>
							×
						</button>
					)}
				</div>
			))}
			{adding ? (
				<input
					ref={input}
					className="ds-docs-pg-new-file"
					aria-label="New file name, such as Chart.tsx or styles.css"
					aria-invalid={invalid}
					placeholder="Chart.tsx"
					value={name}
					onChange={(event) => setName(event.target.value.trim())}
					onBlur={close}
					onKeyDown={(event) => {
						if (event.key === "Escape") close();
						if (event.key === "Enter" && name && !invalid) {
							onAdd(name);
							close();
						}
					}}
				/>
			) : (
				<button
					type="button"
					className="ds-docs-pg-tab-add"
					aria-label="Add file"
					title="Add file"
					onClick={() => setAdding(true)}
				>
					+
				</button>
			)}
		</div>
	);
}

function Console({ logs, onClear }: { logs: Log[]; onClear: () => void }) {
	const [open, setOpen] = useState(false);
	const end = useRef<HTMLLIElement>(null);
	const hasLogs = logs.length > 0;

	useEffect(() => {
		if (hasLogs) setOpen(true);
	}, [hasLogs]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: scroll on each new entry.
	useEffect(() => {
		end.current?.scrollIntoView({ block: "nearest" });
	}, [logs]);

	return (
		<div className="ds-docs-pg-console" data-open={open || undefined}>
			<div className="ds-docs-pg-console-bar">
				<button
					type="button"
					aria-expanded={open}
					aria-controls="ds-docs-pg-console-log"
					onClick={() => setOpen(!open)}
				>
					Console
					{hasLogs && <span className="ds-docs-pg-count">{logs.length}</span>}
				</button>
				<button
					type="button"
					className="ds-docs-pg-button"
					onClick={onClear}
					disabled={!hasLogs}
				>
					Clear
				</button>
			</div>
			<ol id="ds-docs-pg-console-log" role="log" hidden={!open}>
				{logs.map((log, i) => (
					<li key={i} data-level={log.level}>
						{log.text}
					</li>
				))}
				{!hasLogs && (
					<li className="ds-docs-pg-console-empty">
						Nothing logged yet. Calls to console.log from your code show here.
					</li>
				)}
				<li ref={end} aria-hidden="true" />
			</ol>
		</div>
	);
}

const SPLIT_MIN = 25;
const SPLIT_MAX = 75;

function Splitter({
	value,
	onChange,
	panes,
}: {
	value: number;
	onChange: Dispatch<SetStateAction<number>>;
	panes: RefObject<HTMLDivElement | null>;
}) {
	const clamp = (n: number) =>
		Math.round(Math.min(SPLIT_MAX, Math.max(SPLIT_MIN, n)));

	return (
		// biome-ignore lint/a11y/useSemanticElements: an <hr> can't be focused or dragged.
		<div
			role="separator"
			aria-orientation="vertical"
			aria-label="Resize code and preview"
			aria-valuenow={value}
			aria-valuemin={SPLIT_MIN}
			aria-valuemax={SPLIT_MAX}
			tabIndex={0}
			className="ds-docs-pg-splitter"
			onPointerDown={(event) => {
				if (event.button !== 0) return;
				const rect = panes.current?.getBoundingClientRect();
				if (!rect) return;
				const target = event.currentTarget;
				target.setPointerCapture(event.pointerId);
				document.body.classList.add("ds-docs-pg-resizing");
				const move = (e: PointerEvent) =>
					onChange(clamp(((e.clientX - rect.left) / rect.width) * 100));
				const up = () => {
					document.body.classList.remove("ds-docs-pg-resizing");
					target.removeEventListener("pointermove", move);
					target.removeEventListener("pointerup", up);
					target.removeEventListener("pointercancel", up);
				};
				target.addEventListener("pointermove", move);
				target.addEventListener("pointerup", up);
				target.addEventListener("pointercancel", up);
			}}
			onDoubleClick={() => onChange(50)}
			onKeyDown={(event) => {
				const step = event.shiftKey ? 10 : 2;
				if (event.key === "ArrowLeft") onChange((v) => clamp(v - step));
				else if (event.key === "ArrowRight") onChange((v) => clamp(v + step));
				else if (event.key === "Home") onChange(SPLIT_MIN);
				else if (event.key === "End") onChange(SPLIT_MAX);
				else return;
				event.preventDefault();
			}}
		/>
	);
}
