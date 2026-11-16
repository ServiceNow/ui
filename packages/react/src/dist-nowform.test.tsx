/**
 * Renders a selective NowForm from the built entries the docs import from.
 * Each entry bundles its own NowField copy, so only dist/ shows whether
 * NowForm still recognizes the one from the NowField entry. Requires
 * `pnpm build`.
 */
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

const dist = resolve(import.meta.dirname, "../dist");

if (!existsSync(dist)) {
	throw new Error("dist/ not found, run `pnpm build` first");
}

const { NowField } = await import(resolve(dist, "NowField.js"));
const { NowForm } = await import(resolve(dist, "NowForm.js"));

const schema = {
	type: "object",
	properties: {
		name: { type: "string", title: "Name" },
		email: { type: "string", title: "Email" },
		phone: { type: "string", title: "Phone" },
	},
};

describe("built NowForm", () => {
	it("renders only a selective form's NowField children, in order", () => {
		render(
			<NowForm schema={schema} selective>
				<NowField name="phone" />
				<NowField name="name" />
			</NowForm>,
		);
		const inputs = screen.getAllByRole("textbox");
		expect(inputs.map((i) => i.getAttribute("name"))).toEqual([
			"phone",
			"name",
		]);
	});
});
