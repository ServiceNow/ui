/**
 * Turns the component docs in packages/<framework>/docs into Fumadocs pages,
 * so the site renders the same markdown that ships to npm. Each framework gets
 * its own sub-route, /docs/<framework>/components/<page>. That is always the
 * latest major, the one in the working tree. Older majors are frozen copies
 * under content/docs/v<major>/<framework>/, served at /docs/v<major>/<framework>/…;
 * this script doesn't touch them.
 *
 * For each page in FRAMEWORKS it:
 * - moves the `# Title` and the first paragraph into frontmatter,
 * - replaces each typechecked example block with a live Preview / Code pair
 *   (or, for examples that need an instance, a stand-in preview or the code
 *   alone; see `standIns`),
 * - drops the markdown-autodocs HTML comments (MDX rejects HTML comments),
 * - points `./Other.md` links at the site's routes, or unlinks them when the
 *   site doesn't have that page yet.
 *
 * It also writes the sidebar: a meta.json per folder under components/.
 *
 * Output (gitignored): content/docs/<framework>/components/,
 * generated/examples/<framework>/*.example.tsx, and generated/versions.json,
 * which records each framework's latest major (`{ "react": "v0" }`) for the
 * version select.
 */
import {
	copyFileSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Component docs per framework. The key is the URL segment and the folder
 * under content/docs; `pkg` is the folder under packages/. Every
 * packages/<pkg>/docs/*.md except README.md becomes a page. Adding a framework
 * means adding an entry here and its content/docs/<framework>/meta.json.
 *
 * The sidebar has two collapsible sections:
 * - Platform Components: one collapsible folder per entry of `platform`, in
 *   that order. The folder opens on the component's own page and lists its
 *   `related` pages, then a Hooks folder with its `hooks`.
 * - Base Components: every other page, by title, then a Utilities folder with
 *   the `utilities` pages.
 * A hook (`use…`) must be listed under a platform component.
 *
 * `standIns` covers examples that can't run on this site, which has no
 * ServiceNow instance. A name means the preview renders that export of
 * components/fixture-previews.tsx instead; `null` means no preview, only the
 * code.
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
		standIns: {
			NowForm: "NowFormFixturePreview",
			NowList: "NowListFixturePreview",
			// Fetch from an instance.
			FormMessages: null,
			NowField: null,
			NowFormActions: null,
			NowInstanceProvider: null,
			NowListRowActions: null,
			useGlideActions: null,
			useGlideDelete: null,
			useGlideForm: null,
			useGlideList: null,
			useInstanceOptions: null,
			// Take props (a sysId, a field context, class names).
			cx: null,
			useDataLookup: null,
			useDependentChoices: null,
			useReferenceLookup: null,
			// Call registerWidget / setFallbackWidget on import, which would
			// rewire every form on the site for the rest of the session.
			FieldWrapper: null,
			widgets: null,
		},
	},
};

/** The sidebar sections, as Fumadocs group folders: shown, but not in URLs. */
const PLATFORM = "(platform)";
const BASE = "(base)";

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
 * Where each page goes, by name: its file under components/ (no extension)
 * and its URL. Throws on a name in the config that has no doc, and on a hook
 * no platform component claims.
 */
function placePages(framework, names, baseUrl) {
	const { platform, utilities = [] } = FRAMEWORKS[framework];
	const files = new Map();
	for (const group of platform) {
		const dir = `${PLATFORM}/${slug(group.page)}`;
		files.set(group.page, `${dir}/index`);
		for (const name of group.related ?? [])
			files.set(name, `${dir}/${slug(name)}`);
		for (const name of group.hooks ?? [])
			files.set(name, `${dir}/hooks/${slug(name)}`);
	}
	for (const name of utilities)
		files.set(name, `${BASE}/utilities/${slug(name)}`);
	for (const name of files.keys())
		if (!names.includes(name))
			throw new Error(`FRAMEWORKS.${framework}: no doc named "${name}"`);
	for (const name of names) {
		if (files.has(name)) continue;
		if (/^use[A-Z]/.test(name))
			throw new Error(
				`FRAMEWORKS.${framework}: list hook "${name}" under a platform component`,
			);
		files.set(name, `${BASE}/${slug(name)}`);
	}
	// Group folders, `(name)`, don't appear in URLs.
	const urlOf = (file) =>
		`${baseUrl}/${file.replace(/\([^/]+\)\//g, "").replace(/\/?index$/, "")}`;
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
			if (example in standIns) {
				preview = standIns[example];
				if (preview) usedStandIns.add(preview);
			} else {
				examples.add(example);
				preview = componentName(example);
			}
			previews.push(
				preview
					? `<ComponentPreview preview={<${preview} />}>\n\n${code}\n\n</ComponentPreview>`
					: code,
			);
			return `@@PREVIEW_${previews.length - 1}@@`;
		});
	body = body.replace(HTML_COMMENT, "");
	body = body.replace(RELATIVE_LINK, (_, text, target, hash = "") =>
		places.has(target) ? `[${text}](${places.get(target).url}${hash})` : text,
	);
	body = escapeProse(body).replace(/@@PREVIEW_(\d+)@@/g, (_, i) => previews[i]);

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
		copyFileSync(from, to);
		// Examples attach event handlers, so they must render on the client.
		writeFileSync(to, `"use client";\n\n${readFileSync(to, "utf8")}`);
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

/** Writes the sidebar: a meta.json for components/ and each folder in it. */
function writeMeta(framework, titles, contentDir) {
	const { platform, utilities = [] } = FRAMEWORKS[framework];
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

	const claimed = new Set(utilities);
	for (const group of platform) {
		const dir = `${PLATFORM}/${slug(group.page)}`;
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
		write(`${BASE}/utilities`, {
			title: "Utilities",
			pages: sorted(utilities),
		});

	const base = [...titles.keys()].filter((name) => !claimed.has(name));
	write(PLATFORM, {
		title: "Platform Components",
		defaultOpen: true,
		pages: platform.map((group) => slug(group.page)),
	});
	write(BASE, {
		title: "Base Components",
		defaultOpen: true,
		pages: [...sorted(base), ...(utilities.length ? ["utilities"] : [])],
	});
	write(".", { title: "Components", pages: [PLATFORM, BASE] });
}

rmSync(generatedRoot, { recursive: true, force: true });
const latest = {};
for (const framework of Object.keys(FRAMEWORKS)) {
	const contentDir = resolve(appDir, "content/docs", framework, "components");
	// Clear old output, so a deleted doc doesn't leave its page behind.
	rmSync(contentDir, { recursive: true, force: true });
	mkdirSync(contentDir, { recursive: true });
	mkdirSync(resolve(generatedRoot, framework), { recursive: true });

	const names = listPages(framework);
	const places = placePages(framework, names, `/docs/${framework}/components`);
	const titles = new Map(
		names.map((name) => [name, convert(framework, name, places, contentDir)]),
	);
	writeMeta(framework, titles, contentDir);
	latest[framework] = versionOf(framework);
	console.log(
		`sync-docs: wrote ${names.length} ${framework} ${latest[framework]} page(s).`,
	);
}
writeFileSync(
	resolve(appDir, "generated/versions.json"),
	`${JSON.stringify(latest, null, "\t")}\n`,
);
