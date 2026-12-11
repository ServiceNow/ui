import type { Anatomy, AnatomyPart } from "../../docs/anatomy/types.ts";

type Line = { tag: string; note: string };

function childrenOf(anatomy: Anatomy, parent: string | undefined) {
	return anatomy.parts.filter((part) => part.parent === parent);
}

export const renderedForYou = (part: AnatomyPart) =>
	part.kind === "built-in" || part.kind === "region";

/** A part's name in prose and labels: a built-in part goes by its component or class. */
export function displayName(part: AnatomyPart): string {
	if (!renderedForYou(part)) return part.name;
	return part.component ?? part.className ?? part.name;
}

function nameOf(anatomy: Anatomy, name: string): string {
	const part = anatomy.parts.find((p) => p.name === name);
	return part ? displayName(part) : name;
}

/** The opening tag of a part in the tree, without its closing `>` or ` />`. */
function openTag(part: AnatomyPart): string {
	if (!renderedForYou(part) || part.component) return `<${displayName(part)}`;
	if (!part.element) return `<${part.name}`;
	const role = part.role ? ` role="${part.role}"` : "";
	const cls = part.className ? ` class="${part.className}"` : "";
	return `<${part.element}${role}${cls}`;
}

/** Parts in tree order: each part, then its children. */
export function partsInTreeOrder(anatomy: Anatomy): AnatomyPart[] {
	const walk = (parent?: string): AnatomyPart[] =>
		childrenOf(anatomy, parent).flatMap((part) => [part, ...walk(part.name)]);
	return walk(undefined);
}

function annotation(anatomy: Anatomy, part: AnatomyPart): string {
	const notes: string[] = [];
	const parent = anatomy.parts.find((p) => p.name === part.parent);
	if (renderedForYou(part) && !(parent && renderedForYou(parent)))
		notes.push("rendered for you");
	if (part.required) notes.push("required");
	if (part.optional) notes.push("optional");
	for (const ref of anatomy.references) {
		if (ref.target === part.name)
			notes.push(
				`${ref.phrase} ${nameOf(anatomy, ref.part)} (${ref.attribute})`,
			);
	}
	return notes.join(" · ");
}

function treeLines(anatomy: Anatomy): Line[] {
	const lines: Line[] = [];
	const walk = (parent: string | undefined, depth: number) => {
		const indent = "  ".repeat(depth);
		const children = childrenOf(anatomy, parent);
		const hasChildren = (part: AnatomyPart) =>
			childrenOf(anatomy, part.name).length > 0;
		for (const part of children) {
			const tag = `${openTag(part)}${hasChildren(part) ? ">" : " />"}`;
			lines.push({ tag: indent + tag, note: annotation(anatomy, part) });
			walk(part.name, depth + 1);
		}
	};
	walk(undefined, 0);
	return lines;
}

function renderTree(anatomy: Anatomy): string {
	const lines = treeLines(anatomy);
	const column =
		Math.max(...lines.filter((l) => l.note).map((l) => l.tag.length), 0) + 4;
	return lines
		.map((l) => (l.note ? l.tag.padEnd(column) + l.note : l.tag))
		.join("\n");
}

const code = (text: string) => `\`${text}\``;

function renders(part: AnatomyPart): string {
	if (!part.element) return "";
	const tag = code(
		`<${part.element}${part.role ? ` role="${part.role}"` : ""}>`,
	);
	return part.className
		? `Renders ${tag} with the class ${code(part.className)}.`
		: `Renders ${tag}.`;
}

const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1);

/** What the part renders, its class, its flags, its note and its references, as one paragraph. */
export function partSummary(anatomy: Anatomy, part: AnatomyPart): string {
	return [
		renders(part),
		part.required && "Required.",
		part.optional && "Optional.",
		part.kind === "companion" && part.entry && `From ${code(part.entry)}.`,
		part.note,
		...anatomy.references
			.filter((ref) => ref.target === part.name)
			.map(
				(ref) =>
					`${capitalize(ref.phrase)} ${code(nameOf(anatomy, ref.part))} (${code(ref.attribute)}).`,
			),
	]
		.filter(Boolean)
		.join(" ");
}

export function altText(anatomy: Anatomy): string {
	const names = partsInTreeOrder(anatomy)
		.filter((part) => part.kind !== "built-in")
		.map(displayName);
	return `${anatomy.component} anatomy: ${names.join(", ")}`;
}

export function renderMarkdown(anatomy: Anatomy): string {
	return [
		`![${altText(anatomy)}](./anatomy/${anatomy.component}.svg)`,
		"",
		"```text",
		renderTree(anatomy),
		"```",
		"",
	].join("\n");
}
