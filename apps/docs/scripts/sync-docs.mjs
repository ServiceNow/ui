/**
 * Turns packages/<framework>/docs into the latest major's pages at
 * /docs/<framework>/components/<page> and, for guides, /docs/<framework>/<page>,
 * plus their sidebar meta.json files.
 * Older majors under content/docs/v<major>/ are frozen and left alone. Example
 * blocks become live Preview / Code pairs, and MDX-breaking autodocs comments
 * are dropped. Anatomy diagrams are inlined so they follow the site theme.
 * The examples of the site's own pages, in examples/, are copied too.
 *
 * Output (gitignored): content/docs/<framework>/components/ and (guides)/,
 * generated/examples/ (site/ for the site's own), generated/versions.json (the latest major per
 * framework, for the version select), and generated/playground-examples.json
 * (the source of each live example, for "Open in Playground").
 */
import {
	mkdirSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Keyed by URL segment; `pkg` is the folder under packages/. A new framework
 * also needs content/docs/<framework>/meta.json.
 *
 * `platform` pages get their own sidebar folder (with `related` and `hooks`);
 * every other page goes under Base Components. A hook must be listed under a
 * platform component. `guides` are pages about the whole library, listed in
 * sidebar order after Getting started.
 *
 * `standIns` covers examples that need an instance: a name renders that export
 * of components/fixture-previews.tsx, `null` shows only the code. As
 * `{ preview, template }`, "Open in Playground" opens that playground/ template.
 */
const FRAMEWORKS = {
	react: {
		pkg: "react",
		platform: [
			{
				page: "NowForm",
				related: [
					"FieldWrapper",
					"FormMessages",
					"NowField",
					"NowFormActions",
					"widgets",
				],
				hooks: [
					"useDataLookup",
					"useDependentChoices",
					"useGlideActions",
					"useGlideDelete",
					"useGlideForm",
					"useGlideSubmit",
					"useReferenceLookup",
				],
			},
			{ page: "NowList", hooks: ["useGlideList"] },
			{ page: "NowInstanceProvider", hooks: ["useInstanceOptions"] },
		],
		utilities: ["cx"],
		guides: ["ImportPaths", "Styling", "Localization", "Accessibility"],
		standIns: {
			NowForm: "NowFormFixturePreview",
			NowList: { preview: "NowListTablePreview", template: "incident-list" },
			// Call an instance.
			FormMessages: null,
			NowField: null,
			NowFormActions: null,
			NowInstanceProvider: null,
			NowListRowActions: null,
			useGlideActions: null,
			useGlideDelete: null,
			useGlideForm: null,
			useGlideList: null,
			useGlideSubmit: null,
			useInstanceOptions: null,
			// Take props (a sysId, a field context, class names).
			cx: null,
			useDataLookup: null,
			useDependentChoices: null,
			useReferenceLookup: null,
		},
	},
};

/** The sidebar sections, as Fumadocs group folders: shown, but not in URLs. */
const PLATFORM = "(platform)";
const BASE = "(base)";
const GUIDES = "(guides)";
const COMPONENTS = "components";

const appDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const generatedRoot = resolve(appDir, "generated/examples");

/**
 * The JSX name an example is imported as. It must start with a capital, or JSX
 * treats `<useGlideSubmitExample />` as an unknown HTML tag and renders nothing.
 */
const componentName = (example) =>
	`${example[0].toUpperCase()}${example.slice(1)}Example`;

/** `NowForm` → `now-form`. */
const slug = (name) =>
	name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

// Example blocks look like:
//   <!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Button.example.tsx) -->
//   <!-- The below code snippet is automatically added from ... -->
//   ```tsx ... ```
//   <!-- MARKDOWN-AUTO-DOCS:END -->
const EXAMPLE_BLOCK =
	/<!-- MARKDOWN-AUTO-DOCS:START \(CODE:src=\.\.\/examples\/([\w.]+)\.example\.tsx\) -->[\s\S]*?(```tsx\n[\s\S]*?\n```)[\s\S]*?<!-- MARKDOWN-AUTO-DOCS:END -->/g;
const HTML_COMMENT = /<!--[\s\S]*?-->\n?/g;
/** `> [!NOTE]` and `> [!WARNING]`, which become Fumadocs callouts. */
const GITHUB_ALERT = /^> \[!(NOTE|WARNING)\]\n((?:>.*\n?)+)/gm;
/** `![alt](./anatomy/Dialog.svg)`, which becomes an inline `<AnatomyDiagram>`. */
const ANATOMY_IMAGE = /!\[[^\]]*\]\(\.\/anatomy\/(\w+)\.svg\)/g;
const RELATIVE_LINK = /\[([^\]]+)\]\(\.\/([\w.]+)\.md(#[^)]*)?\)/g;

/**
 * Escape what MDX would parse as JSX in prose — `{…}` expressions and `<tag>`
 * mentions like "the `<legend>` element" written without backticks — leaving
 * code untouched. Inline code may wrap onto the next line, not past a blank one.
 */
function escapeProse(markdown) {
	return markdown
		.split(/(```[\s\S]*?```|`(?:[^`\n]|\n(?!\n))+`)/g)
		.map((part, i) => (i % 2 === 1 ? part : part.replace(/[{}<]/g, "\\$&")))
		.join("");
}

const pkgDir = (framework) =>
	resolve(appDir, "../../packages", FRAMEWORKS[framework].pkg);

/** Every doc page of a framework, by file name without `.md`. */
const listPages = (framework) =>
	readdirSync(resolve(pkgDir(framework), "docs"))
		.filter((file) => file.endsWith(".md") && file !== "README.md")
		.map((file) => file.slice(0, -".md".length));

/** The package's major version, as a URL segment: `0.0.2` → `v0`. */
const versionOf = (framework) =>
	`v${JSON.parse(readFileSync(resolve(pkgDir(framework), "package.json"), "utf8")).version.split(".")[0]}`;

/**
 * Where each page goes, by name: its file under content/docs/<framework>/
 * (no extension) and its URL. Throws on a name in the config that has no doc, and on a hook
 * no platform component claims.
 */
function placePages(framework, names) {
	const { platform, utilities = [], guides = [] } = FRAMEWORKS[framework];
	const files = new Map();
	for (const group of platform) {
		const dir = `${COMPONENTS}/${PLATFORM}/${slug(group.page)}`;
		files.set(group.page, `${dir}/index`);
		for (const name of group.related ?? [])
			files.set(name, `${dir}/${slug(name)}`);
		for (const name of group.hooks ?? [])
			files.set(name, `${dir}/hooks/${slug(name)}`);
	}
	for (const name of utilities)
		files.set(name, `${COMPONENTS}/${BASE}/utilities/${slug(name)}`);
	for (const name of guides) files.set(name, `${GUIDES}/${slug(name)}`);
	for (const name of files.keys())
		if (!names.includes(name))
			throw new Error(`FRAMEWORKS.${framework}: no doc named "${name}"`);
	for (const name of names) {
		if (files.has(name)) continue;
		if (/^use[A-Z]/.test(name))
			throw new Error(
				`FRAMEWORKS.${framework}: list hook "${name}" under a platform component`,
			);
		files.set(name, `${COMPONENTS}/${BASE}/${slug(name)}`);
	}
	// Group folders, `(name)`, don't appear in URLs.
	const urlOf = (file) =>
		`/docs/${framework}/${file.replace(/\([^/]+\)\//g, "").replace(/\/?index$/, "")}`;
	return new Map(
		[...files].map(([name, file]) => [name, { file, url: urlOf(file) }]),
	);
}

/** Converts one page and returns its title. */
function convert(framework, name, places, contentDir) {
	const { standIns = {} } = FRAMEWORKS[framework];
	const examplesDir = resolve(pkgDir(framework), "examples");
	const generatedExamplesDir = resolve(generatedRoot, framework);

	const source = readFileSync(
		resolve(pkgDir(framework), "docs", `${name}.md`),
		"utf8",
	);

	const [, title, rest] = source.match(/^# (.+)\n+([\s\S]*)$/) ?? [];
	if (!title) throw new Error(`${name}.md: expected a "# Title" first line`);
	const [description, ...bodyParts] = rest.split(/\n\n/);
	// The description renders as plain text under the title, so markup there
	// shows up raw. Keep tags, roles, and class names in the next paragraph.
	if (/<[a-zA-Z/]|\b(?:class|role)=/.test(description)) {
		throw new Error(
			`${name}.md: the first paragraph becomes the page description and must not contain HTML tags, role=, or class=`,
		);
	}

	// Swap example blocks for placeholders first, so escaping the prose
	// doesn't touch the JSX inserted for them.
	const examples = new Set();
	const usedStandIns = new Set();
	const previews = [];
	let body = bodyParts
		.join("\n\n")
		.replace(EXAMPLE_BLOCK, (_, example, code) => {
			let preview;
			let link = "";
			if (example in standIns) {
				const standIn = standIns[example];
				preview = standIn?.preview ?? standIn;
				if (preview) usedStandIns.add(preview);
				// A stand-in runs its example on a playground template, if any.
				if (standIn?.template)
					link = ` template=${JSON.stringify(standIn.template)}`;
			} else {
				examples.add(example);
				preview = componentName(example);
				// Only examples that run as written open in the playground as is.
				link = ` playground=${JSON.stringify(example)}`;
			}
			previews.push(
				preview
					? `<ComponentPreview preview={<${preview} />}${link}>\n\n${code}\n\n</ComponentPreview>`
					: code,
			);
			return `@@PREVIEW_${previews.length - 1}@@`;
		});
	// Inline, not <img>, so the diagram's colours follow the site's theme tokens.
	body = body.replace(ANATOMY_IMAGE, (_, diagram) => {
		const svg = readFileSync(
			resolve(pkgDir(framework), "docs/anatomy", `${diagram}.svg`),
			"utf8",
		);
		previews.push(`<AnatomyDiagram svg={${JSON.stringify(svg)}} />`);
		return `@@PREVIEW_${previews.length - 1}@@`;
	});
	body = body.replace(HTML_COMMENT, "");
	body = body.replace(RELATIVE_LINK, (_, text, target, hash = "") =>
		places.has(target) ? `[${text}](${places.get(target).url}${hash})` : text,
	);
	body = escapeProse(body)
		.replace(/@@PREVIEW_(\d+)@@/g, (_, i) => previews[i])
		.replace(GITHUB_ALERT, (_, kind, text) => {
			const type = kind === "WARNING" ? "warn" : "info";
			return `<Callout type="${type}">\n${text.replace(/^> ?/gm, "")}</Callout>\n`;
		});

	const imports = [...examples]
		.map(
			(e) =>
				`import ${componentName(e)} from "@/generated/examples/${framework}/${e}.example";`,
		)
		.join("\n");
	const standInImport = usedStandIns.size
		? `import { ${[...usedStandIns].join(", ")} } from "@/components/fixture-previews";`
		: "";

	for (const example of examples) {
		const from = resolve(examplesDir, `${example}.example.tsx`);
		const to = resolve(generatedExamplesDir, `${example}.example.tsx`);
		const code = readFileSync(from, "utf8");
		// Examples attach event handlers, so they must render on the client.
		writeFileSync(to, `"use client";\n\n${code}`);
		playgroundExamples[example] = code;
	}

	const frontmatter = [
		"---",
		`title: ${JSON.stringify(title)}`,
		// The description is plain text, so a link keeps only its text.
		`description: ${JSON.stringify(
			description
				.replace(/\n/g, " ")
				.replace(/`/g, "")
				.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1"),
		)}`,
		"---",
	].join("\n");

	const out = resolve(contentDir, `${places.get(name).file}.mdx`);
	mkdirSync(dirname(out), { recursive: true });
	writeFileSync(
		out,
		`${frontmatter}\n\n${[imports, standInImport].filter(Boolean).join("\n")}\n\n${body}`,
	);
	return title;
}

/** Writes the sidebar: a meta.json for components/, (guides)/, and each folder in them. */
function writeMeta(framework, titles, contentDir) {
	const { platform, utilities = [], guides = [] } = FRAMEWORKS[framework];
	const byTitle = (a, b) =>
		titles.get(a).localeCompare(titles.get(b), "en", { sensitivity: "base" });
	const sorted = (names) => [...names].sort(byTitle).map(slug);
	const write = (dir, meta) => {
		mkdirSync(resolve(contentDir, dir), { recursive: true });
		writeFileSync(
			resolve(contentDir, dir, "meta.json"),
			`${JSON.stringify(meta, null, "\t")}\n`,
		);
	};

	const claimed = new Set([...utilities, ...guides]);
	for (const group of platform) {
		const dir = `${COMPONENTS}/${PLATFORM}/${slug(group.page)}`;
		const hooks = group.hooks ?? [];
		const related = group.related ?? [];
		for (const name of [group.page, ...related, ...hooks]) claimed.add(name);
		// The folder's index.mdx is the component's own page, so it isn't listed.
		write(dir, {
			title: titles.get(group.page),
			pages: [...sorted(related), ...(hooks.length ? ["hooks"] : [])],
		});
		if (hooks.length)
			write(`${dir}/hooks`, { title: "Hooks", pages: sorted(hooks) });
	}
	if (utilities.length)
		write(`${COMPONENTS}/${BASE}/utilities`, {
			title: "Utilities",
			pages: sorted(utilities),
		});

	const base = [...titles.keys()].filter((name) => !claimed.has(name));
	write(`${COMPONENTS}/${PLATFORM}`, {
		title: "Platform Components",
		defaultOpen: true,
		pages: platform.map((group) => slug(group.page)),
	});
	write(`${COMPONENTS}/${BASE}`, {
		title: "Base Components",
		defaultOpen: true,
		pages: [...sorted(base), ...(utilities.length ? ["utilities"] : [])],
	});
	write(COMPONENTS, { title: "Components", pages: [PLATFORM, BASE] });
	write(GUIDES, { pages: guides.map(slug) });
}

/** Example name → source, for "Open in Playground". */
const playgroundExamples = {};

rmSync(generatedRoot, { recursive: true, force: true });
const latest = {};
for (const framework of Object.keys(FRAMEWORKS)) {
	const contentDir = resolve(appDir, "content/docs", framework);
	// Clear old output, so a deleted doc doesn't leave its page behind.
	for (const dir of [COMPONENTS, GUIDES])
		rmSync(resolve(contentDir, dir), { recursive: true, force: true });
	mkdirSync(resolve(generatedRoot, framework), { recursive: true });

	const names = listPages(framework);
	const places = placePages(framework, names);
	const titles = new Map(
		names.map((name) => [name, convert(framework, name, places, contentDir)]),
	);
	writeMeta(framework, titles, contentDir);
	latest[framework] = versionOf(framework);
	console.log(
		`sync-docs: wrote ${names.length} ${framework} ${latest[framework]} page(s).`,
	);
}

const siteExamplesDir = resolve(appDir, "examples");
mkdirSync(resolve(generatedRoot, "site"), { recursive: true });
for (const file of readdirSync(siteExamplesDir)) {
	const name = file.replace(/\.example\.tsx$/, "");
	if (name in playgroundExamples)
		throw new Error(`examples/${file}: a package example is named "${name}"`);
	const code = readFileSync(resolve(siteExamplesDir, file), "utf8");
	writeFileSync(
		resolve(generatedRoot, "site", file),
		`"use client";\n\n${code}`,
	);
	playgroundExamples[name] = code;
}
writeFileSync(
	resolve(appDir, "generated/versions.json"),
	`${JSON.stringify(latest, null, "\t")}\n`,
);
writeFileSync(
	resolve(appDir, "generated/playground-examples.json"),
	`${JSON.stringify(playgroundExamples, null, "\t")}\n`,
);
