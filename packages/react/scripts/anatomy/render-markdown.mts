import type { Anatomy, AnatomyPart } from "../../docs/anatomy/types.ts";

type Line = { tag: string; note: string };

function childrenOf(anatomy: Anatomy, parent: string | undefined) {
	return anatomy.parts.filter((part) => part.parent === parent);
}

const renderedForYou = (part: AnatomyPart) =>
	part.kind === "built-in" || part.kind === "region";

/** Parts in tree order: each part, then its children. */
export function partsInTreeOrder(anatomy: Anatomy): AnatomyPart[] {
	const walk = (parent?: string): AnatomyPart[] =>
		childrenOf(anatomy, parent).flatMap((part) => [part, ...walk(part.name)]);
	return walk(undefined);
}

function annotation(anatomy: Anatomy, part: AnatomyPart): string {
	const notes: string[] = [];
	if (part.props?.length) notes.push(part.props.join(", "));
	if (part.required) notes.push("required");
	if (part.optional) notes.push("optional");
	for (const ref of anatomy.references) {
		if (ref.target === part.name)
			notes.push(`${ref.phrase} ${ref.part} (${ref.attribute})`);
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
			const tag = renderedForYou(part)
				? `${part.name} (rendered for you)`
				: `<${part.name}${hasChildren(part) ? ">" : " />"}`;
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

const cell = (text: string) => text.replaceAll("|", "\\|");
const code = (text: string) => `\`${cell(text)}\``;

function renders(part: AnatomyPart): string {
	if (!part.element) return "nothing";
	return code(`<${part.element}${part.role ? ` role="${part.role}"` : ""}>`);
}

const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1);

function tableNotes(anatomy: Anatomy, part: AnatomyPart): string {
	return [
		part.required && "Required.",
		part.optional && "Optional.",
		part.kind === "companion" && part.entry && `From \`${part.entry}\`.`,
		part.note,
		...anatomy.references
			.filter((ref) => ref.target === part.name)
			.map(
				(ref) =>
					`${capitalize(ref.phrase)} \`${ref.part}\` (\`${ref.attribute}\`).`,
			),
	]
		.filter(Boolean)
		.join(" ");
}

function renderTable(anatomy: Anatomy): string {
	const rows = partsInTreeOrder(anatomy).map((part) => {
		const name = renderedForYou(part)
			? `${part.name} (built-in)`
			: code(part.name);
		return `| ${[
			name,
			renders(part),
			part.className ? code(part.className) : "",
			(part.props ?? []).map(code).join(", "),
			cell(tableNotes(anatomy, part)),
		].join(" | ")} |`;
	});
	return [
		"| Part | Renders | Class | Props | Notes |",
		"| --- | --- | --- | --- | --- |",
		...rows,
	].join("\n");
}

export function altText(anatomy: Anatomy): string {
	const names = partsInTreeOrder(anatomy)
		.filter((part) => part.kind !== "built-in")
		.map((part) => part.name);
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
		renderTable(anatomy),
		"",
	].join("\n");
}
