import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";

const dist = resolve(import.meta.dirname, "../dist");

if (!existsSync(dist)) {
	throw new Error("dist/ not found, run `pnpm build` first");
}

const load = (entry: string) => import(resolve(dist, `${entry}.js`));

const root = await load("index");
const unstyled = await load("unstyled");
const nowForm = await load("NowForm");
const nowList = await load("NowList");
const fieldWrapper = await load("FieldWrapper");
const useGlideList = await load("hooks/useGlideList");
const unstyledNowForm = await load("unstyled/NowForm");
const unstyledNowList = await load("unstyled/NowList");

const schema = {
	type: "object",
	properties: { name: { type: "string", title: "Name" } },
};

afterEach(() => cleanup());

describe.each([
	["/NowForm with root FieldWrapper", nowForm.NowForm, root.FieldWrapper],
	["root NowForm with /FieldWrapper", root.NowForm, fieldWrapper.FieldWrapper],
	[
		"/unstyled/NowForm with /FieldWrapper",
		unstyledNowForm.NowForm,
		fieldWrapper.FieldWrapper,
	],
])("%s", (_, NowForm, FieldWrapper) => {
	it("links the field label to the control", () => {
		const { container } = render(
			<NowForm
				schema={schema}
				widgetMap={{
					string: (ctx: unknown) => (
						<FieldWrapper ctx={ctx}>
							<span />
						</FieldWrapper>
					),
				}}
			/>,
		);
		expect(container.querySelector("label")?.getAttribute("for")).toBeTruthy();
	});
});

describe.each([
	["/NowForm", nowForm.NowForm],
	["/unstyled/NowForm", unstyledNowForm.NowForm],
])("root NowFormProvider with %s", (_, NowForm) => {
	function Reader() {
		const dirty = root.useFormDirty();
		const actions = root.useFormActions();
		return <output>{dirty && actions ? "connected" : "disconnected"}</output>;
	}

	it("shows the form to root hooks", async () => {
		render(
			<root.NowFormProvider>
				<Reader />
				<NowForm schema={schema} />
			</root.NowFormProvider>,
		);
		await waitFor(() =>
			expect(screen.getByRole("status").textContent).toBe("connected"),
		);
	});
});

function GlideListHook() {
	useGlideList.useGlideList({ table: "incident" });
	return null;
}

describe.each<[string, () => ReactNode]>([
	["/NowList", () => <nowList.NowList table="incident" />],
	["/unstyled/NowList", () => <unstyledNowList.NowList table="incident" />],
	["/NowForm", () => <nowForm.NowForm table="incident" sysId="-1" />],
	["/hooks/useGlideList", () => <GlideListHook />],
	["/unstyled root NowList", () => <unstyled.NowList table="incident" />],
])("root NowInstanceProvider with %s", (_, child) => {
	it("sends requests to the configured instance", async () => {
		const urls: string[] = [];
		const httpClient = {
			request: (url: string) => {
				urls.push(url);
				return new Promise(() => {});
			},
		};
		render(
			<root.NowInstanceProvider
				instance={{ baseUrl: "https://configured.example.test", httpClient }}
			>
				{child()}
			</root.NowInstanceProvider>,
		);
		await waitFor(() =>
			expect(urls[0]).toBe("https://configured.example.test/api/now/graphql"),
		);
	});
});

describe("UnknownFieldError", () => {
	it.each([
		["/NowForm", nowForm],
		["/unstyled/NowForm", unstyledNowForm],
	])("thrown by %s passes a root instanceof check", (_, entry) => {
		expect(new entry.UnknownFieldError()).toBeInstanceOf(
			root.UnknownFieldError,
		);
		expect(new Error()).not.toBeInstanceOf(root.UnknownFieldError);
	});

	it("keeps instanceof checks on a subclass to that subclass", () => {
		class SpecificFieldError extends root.UnknownFieldError {}
		expect(new SpecificFieldError()).toBeInstanceOf(SpecificFieldError);
		expect(new SpecificFieldError()).toBeInstanceOf(nowForm.UnknownFieldError);
		expect(new root.UnknownFieldError()).not.toBeInstanceOf(SpecificFieldError);
	});
});

describe("built entries", () => {
	it("create React contexts only through the shared registry", () => {
		const unshared = readdirSync(dist, { recursive: true, encoding: "utf8" })
			.filter((file) => file.endsWith(".js"))
			.filter((file) =>
				readFileSync(resolve(dist, file), "utf8")
					.split("\n")
					.some(
						(line) =>
							/\bcreateContext\d*\(/.test(line) && !line.includes("shared("),
					),
			);
		expect(unshared).toEqual([]);
	});
});
