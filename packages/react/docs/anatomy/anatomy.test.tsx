/// <reference types="vite/client" />
import { render, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Anatomy, AnatomyFixture, AnatomyPart } from "./types";

const definitions = Object.values(
	import.meta.glob<{ default: Anatomy }>("./*.anatomy.ts", { eager: true }),
).map((module) => module.default);

const fixtures = Object.fromEntries(
	Object.entries(
		import.meta.glob<{ default: AnatomyFixture }>("./*.fixture.tsx", {
			eager: true,
		}),
	).map(([path, module]) => [
		path.replace(/^\.\/|\.fixture\.tsx$/g, ""),
		module.default,
	]),
);

const componentModules = import.meta.glob<Record<string, unknown>>(
	"../../src/components/*.tsx",
);

function nodeOf(part: AnatomyPart): Element | null {
	const byClass = part.className
		? document.querySelector(`.${part.className}`)
		: null;
	if (part.kind === "export" || part.kind === "companion")
		return part.matchByClass
			? byClass
			: document.querySelector(`[data-anatomy="${part.name}"]`);
	return byClass;
}

it("has a fixture for every definition", () => {
	expect(definitions.map((a) => a.component).sort()).toEqual(
		Object.keys(fixtures).sort(),
	);
});

describe.each(
	definitions.map((a) => [a.component, a] as const),
)("%s anatomy", (component, anatomy) => {
	const fixture = fixtures[component];
	const byName = new Map(anatomy.parts.map((part) => [part.name, part]));
	const rendering = anatomy.parts.filter((part) => part.element);

	/** Renders the fixture and waits for every part, since some appear after mount. */
	async function mount() {
		render(fixture.render());
		fixture.open?.();
		await waitFor(() => {
			for (const part of rendering)
				expect(nodeOf(part), `${part.name} not found`).not.toBeNull();
		});
	}

	it("exports every part", async () => {
		for (const part of anatomy.parts.filter((p) => p.kind === "export")) {
			expect(fixture.module, part.name).toHaveProperty(part.name);
		}
		for (const part of anatomy.parts.filter((p) => p.kind === "companion")) {
			expect(part.entry, `${part.name} entry`).toBeTruthy();
			const entryName = (part.entry as string).split("/").at(-1);
			const load = componentModules[`../../src/components/${entryName}.tsx`];
			expect(
				load,
				`${part.name} entry ${part.entry} has a module`,
			).toBeDefined();
			expect(await load(), `${part.name} from ${part.entry}`).toHaveProperty(
				part.name,
			);
		}
		const root = await import("../../src/index");
		for (const part of anatomy.parts.filter((p) => p.component)) {
			expect(root, `${part.name} component`).toHaveProperty(
				part.component as string,
			);
		}
	});

	it.each(
		rendering.map((part) => [part.name, part] as const),
	)("renders %s as the declared element and class", async (name, part) => {
		await mount();
		const node = nodeOf(part);
		expect(node, `${name} not found`).not.toBeNull();
		expect(node?.tagName.toLowerCase()).toBe(part.element);
		if (part.className)
			expect(node?.classList.contains(part.className)).toBe(true);
		if (part.role) expect(node?.getAttribute("role")).toBe(part.role);
	});

	it("nests parts as declared", async () => {
		await mount();
		for (const part of rendering) {
			const container = part.renderedIn ?? part.parent;
			const parent = container ? byName.get(container) : undefined;
			if (!parent?.element) continue;
			const node = nodeOf(part);
			const parentNode = nodeOf(parent);
			expect(parentNode, `${parent.name} not found`).not.toBeNull();
			const placed = part.beside
				? node?.parentElement === parentNode?.parentElement
				: parentNode?.contains(node);
			expect(
				placed,
				`${part.name} sits ${part.beside ? "beside" : "inside"} ${parent.name}`,
			).toBe(true);
		}
	});

	for (const ref of anatomy.references) {
		it.skipIf(ref.tested === false)(
			`wires ${ref.part}[${ref.attribute}] to ${ref.target}`,
			async () => {
				await mount();
				const holder = nodeOf(byName.get(ref.part) as AnatomyPart);
				const target = nodeOf(byName.get(ref.target) as AnatomyPart);
				expect(target?.id, `${ref.target} has an id`).toBeTruthy();
				expect(holder?.getAttribute(ref.attribute)).toBe(target?.id);
			},
		);
	}
});
