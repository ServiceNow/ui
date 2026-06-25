import {
	act,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../registry", () => ({
	dispatchWidget: vi.fn(),
	clearWidgets: vi.fn(),
	registerWidget: vi.fn(),
	setFallbackWidget: vi.fn(),
}));

vi.mock("../hooks/useGlideForm", () => ({
	useGlideForm: vi.fn(),
}));

vi.mock("../hooks/useGlideSubmit", () => ({
	useGlideSubmit: vi.fn(),
}));

import type {
	LoadGlideFormResult,
	WidgetContext,
} from "@servicenow/core-components";
import { useGlideForm } from "../hooks/useGlideForm";
import { useGlideSubmit } from "../hooks/useGlideSubmit";
import { dispatchWidget } from "../registry";
import { NowSchemaField } from "./NowSchemaField";
import { NowSchemaForm } from "./NowSchemaForm";

function makeFormResult(
	overrides: Partial<LoadGlideFormResult> = {},
): LoadGlideFormResult {
	return {
		schema: simpleSchema,
		ui: {},
		data: {},
		displayValues: {},
		meta: {
			sysId: "abc123",
			modCount: 0,
			baseTable: "incident",
			canRead: true,
			isValid: true,
			lastErrorMessage: "",
			encodedRecord: "",
		},
		formMessages: [],
		fieldMessages: [],
		dataLookupFields: [],
		...overrides,
	};
}

function textWidget(ctx: WidgetContext) {
	return (
		<input
			data-testid={`field-${ctx.name}`}
			name={ctx.name}
			value={String(ctx.value ?? "")}
			onChange={(e) => ctx.setValue(e.target.value)}
		/>
	);
}

const simpleSchema = {
	type: "object" as const,
	properties: {
		name: { type: "string" as const, title: "Name" },
		email: { type: "string" as const, title: "Email" },
	},
};

beforeEach(() => {
	vi.mocked(dispatchWidget).mockReturnValue(textWidget);
	vi.mocked(useGlideForm).mockReturnValue({
		form: null,
		error: null,
		reload: vi.fn().mockResolvedValue(undefined),
	});
	vi.mocked(useGlideSubmit).mockReturnValue({
		submit: vi.fn().mockResolvedValue(undefined),
		status: "idle",
		error: null,
	});
});

afterEach(() => {
	vi.clearAllMocks();
});

/* ─── schema mode ─── */

describe("NowSchemaForm — schema mode", () => {
	describe("field rendering", () => {
		it("renders fields derived from the schema via walkSchema", () => {
			render(<NowSchemaForm schema={simpleSchema} />);
			expect(screen.getByTestId("field-name")).toBeInTheDocument();
			expect(screen.getByTestId("field-email")).toBeInTheDocument();
		});

		it("passes the current value to each widget", () => {
			render(
				<NowSchemaForm
					schema={simpleSchema}
					data={{ name: "Alice", email: "alice@example.com" }}
				/>,
			);
			expect(screen.getByTestId("field-name")).toHaveValue("Alice");
			expect(screen.getByTestId("field-email")).toHaveValue(
				"alice@example.com",
			);
		});

		it("calls dispatchWidget for each field", () => {
			render(<NowSchemaForm schema={simpleSchema} />);
			expect(vi.mocked(dispatchWidget)).toHaveBeenCalledTimes(2);
		});
	});

	describe("controlled mode", () => {
		it("calls onChange with the updated data when a field changes", () => {
			const onChange = vi.fn();
			render(
				<NowSchemaForm
					schema={simpleSchema}
					data={{ name: "", email: "" }}
					onChange={onChange}
				/>,
			);
			fireEvent.change(screen.getByTestId("field-name"), {
				target: { value: "Bob" },
			});
			expect(onChange).toHaveBeenCalledWith(
				expect.objectContaining({ name: "Bob" }),
				{ field: "name", value: "Bob" },
			);
		});
	});

	describe("uncontrolled mode", () => {
		it("renders with defaultData as the initial value", () => {
			render(
				<NowSchemaForm
					schema={simpleSchema}
					defaultData={{ name: "Charlie" }}
				/>,
			);
			expect(screen.getByTestId("field-name")).toHaveValue("Charlie");
		});

		it("updates internally without an onChange prop", () => {
			render(
				<NowSchemaForm schema={simpleSchema} defaultData={{ name: "" }} />,
			);
			fireEvent.change(screen.getByTestId("field-name"), {
				target: { value: "Dave" },
			});
			expect(screen.getByTestId("field-name")).toHaveValue("Dave");
		});
	});

	describe("form element", () => {
		it("renders a <form> element with class ds-form", () => {
			const { container } = render(<NowSchemaForm schema={simpleSchema} />);
			expect(container.querySelector("form.ds-form")).toBeInTheDocument();
		});

		it("merges a custom className onto the form", () => {
			const { container } = render(
				<NowSchemaForm schema={simpleSchema} className="my-form" />,
			);
			expect(container.querySelector("form.my-form")).toBeInTheDocument();
		});

		it("sets noValidate on the form", () => {
			const { container } = render(<NowSchemaForm schema={simpleSchema} />);
			expect(container.querySelector("form")).toHaveAttribute("novalidate");
		});
	});

	describe("submit button", () => {
		it("does not render a submit button when no onSubmit is provided", () => {
			render(<NowSchemaForm schema={simpleSchema} />);
			expect(screen.queryByRole("button", { name: /save/i })).toBeNull();
		});

		it("renders a Save button when onSubmit is provided", () => {
			render(<NowSchemaForm schema={simpleSchema} onSubmit={vi.fn()} />);
			expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
		});

		it("uses submitLabel for the button text", () => {
			render(
				<NowSchemaForm
					schema={simpleSchema}
					onSubmit={vi.fn()}
					submitLabel="Update"
				/>,
			);
			expect(
				screen.getByRole("button", { name: "Update" }),
			).toBeInTheDocument();
		});

		it("calls onSubmit with the current data when the form is submitted", async () => {
			const onSubmit = vi.fn();
			const { container } = render(
				<NowSchemaForm
					schema={simpleSchema}
					data={{ name: "Alice", email: "a@b.com" }}
					onSubmit={onSubmit}
				/>,
			);
			fireEvent.submit(container.querySelector("form") as HTMLFormElement);
			await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
			expect(onSubmit).toHaveBeenCalledWith(
				expect.objectContaining({
					data: { name: "Alice", email: "a@b.com" },
					preventDefault: expect.any(Function),
				}),
			);
		});

		it("shows Saving… while submitting", async () => {
			let resolve!: () => void;
			const onSubmit = vi.fn(
				() =>
					new Promise<void>((res) => {
						resolve = res;
					}),
			);
			const { container } = render(
				<NowSchemaForm schema={simpleSchema} onSubmit={onSubmit} />,
			);
			fireEvent.submit(container.querySelector("form") as HTMLFormElement);
			await waitFor(() =>
				expect(
					screen.getByRole("button", { name: "Saving…" }),
				).toBeInTheDocument(),
			);
			await act(async () => {
				resolve();
			});
		});

		it("shows an error message when onSubmit throws", async () => {
			const onSubmit = vi.fn().mockRejectedValue(new Error("Server error"));
			const { container } = render(
				<NowSchemaForm schema={simpleSchema} onSubmit={onSubmit} />,
			);
			fireEvent.submit(container.querySelector("form") as HTMLFormElement);
			await waitFor(() =>
				expect(screen.getByText("Server error")).toBeInTheDocument(),
			);
		});

		it("coerces non-Error submission failures to a string message", async () => {
			const onSubmit = vi.fn().mockRejectedValue("plain string error");
			const { container } = render(
				<NowSchemaForm schema={simpleSchema} onSubmit={onSubmit} />,
			);
			fireEvent.submit(container.querySelector("form") as HTMLFormElement);
			await waitFor(() =>
				expect(screen.getByText("plain string error")).toBeInTheDocument(),
			);
		});
	});

	describe("selective mode — schema.properties and schema.required branches", () => {
		it("uses {} when schema.properties is undefined in selective mode", () => {
			// Covers `schema.properties ?? {}` right-side branch (line 277).
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			render(
				<NowSchemaForm schema={{ type: "object" }} selective>
					<NowSchemaField name="missing" />
				</NowSchemaForm>,
			);
			expect(warn).toHaveBeenCalledWith(expect.stringContaining("missing"));
			warn.mockRestore();
		});

		it("respects schema.required when computing required fields in selective mode", () => {
			// Covers `Array.isArray(schema.required)` TRUE branch (line 279).
			const schema = {
				type: "object" as const,
				required: ["name"],
				properties: {
					name: { type: "string" as const },
					email: { type: "string" as const },
				},
			};
			render(
				<NowSchemaForm schema={schema} selective>
					<NowSchemaField name="name" />
					<NowSchemaField name="email" />
				</NowSchemaForm>,
			);
			expect(screen.getByTestId("field-name")).toBeInTheDocument();
			expect(screen.getByTestId("field-email")).toBeInTheDocument();
		});
	});

	describe("selective mode — missing field warning", () => {
		it("warns and skips a NowSchemaField that has no matching schema property", () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			render(
				<NowSchemaForm schema={simpleSchema} selective>
					<NowSchemaField name="nonexistent" />
				</NowSchemaForm>,
			);
			expect(warn).toHaveBeenCalledWith(expect.stringContaining("nonexistent"));
			warn.mockRestore();
		});
	});

	describe("selective mode", () => {
		it("only renders fields listed in NowSchemaField children", () => {
			render(
				<NowSchemaForm schema={simpleSchema} selective>
					<NowSchemaField name="name" />
				</NowSchemaForm>,
			);
			expect(screen.getByTestId("field-name")).toBeInTheDocument();
			expect(screen.queryByTestId("field-email")).toBeNull();
		});

		it("renders fields in the order they appear in children", () => {
			render(
				<NowSchemaForm schema={simpleSchema} selective>
					<NowSchemaField name="email" />
					<NowSchemaField name="name" />
				</NowSchemaForm>,
			);
			const inputs = screen.getAllByRole("textbox");
			expect(inputs[0]).toHaveAttribute("name", "email");
			expect(inputs[1]).toHaveAttribute("name", "name");
		});
	});

	describe("NowSchemaField render override", () => {
		it("calls the render prop with the widget context when provided", () => {
			const renderFn = vi
				.fn()
				.mockReturnValue(<div data-testid="custom-name" />);
			render(
				<NowSchemaForm schema={simpleSchema} selective>
					<NowSchemaField name="name" render={renderFn} />
				</NowSchemaForm>,
			);
			expect(renderFn).toHaveBeenCalledWith(
				expect.objectContaining({ name: "name" }),
			);
			expect(screen.getByTestId("custom-name")).toBeInTheDocument();
		});
	});

	describe("NowSchemaField prop overrides", () => {
		it("applies label override via ui:title", () => {
			render(
				<NowSchemaForm schema={simpleSchema} selective>
					<NowSchemaField name="name" label="Full Name" />
				</NowSchemaForm>,
			);
			expect(vi.mocked(dispatchWidget)).toHaveBeenCalledWith(
				expect.any(Object),
				expect.objectContaining({ "ui:title": "Full Name" }),
			);
		});

		it("applies readOnly override via ui:readonly", () => {
			render(
				<NowSchemaForm schema={simpleSchema} selective>
					<NowSchemaField name="name" readOnly />
				</NowSchemaForm>,
			);
			expect(vi.mocked(dispatchWidget)).toHaveBeenCalledWith(
				expect.any(Object),
				expect.objectContaining({ "ui:readonly": true }),
			);
		});

		it("applies rows override into ui:options.rows", () => {
			render(
				<NowSchemaForm schema={simpleSchema} selective>
					<NowSchemaField name="name" rows={8} />
				</NowSchemaForm>,
			);
			expect(vi.mocked(dispatchWidget)).toHaveBeenCalledWith(
				expect.any(Object),
				expect.objectContaining({
					"ui:options": expect.objectContaining({ rows: 8 }),
				}),
			);
		});

		it("merges uiOptions nested ui:options with the schema ui:options", () => {
			render(
				<NowSchemaForm schema={simpleSchema} selective>
					<NowSchemaField
						name="name"
						uiOptions={{ "ui:options": { custom: true } }}
					/>
				</NowSchemaForm>,
			);
			expect(vi.mocked(dispatchWidget)).toHaveBeenCalledWith(
				expect.any(Object),
				expect.objectContaining({
					"ui:options": expect.objectContaining({ custom: true }),
				}),
			);
		});

		it("applies disabled override via ui:disabled", () => {
			render(
				<NowSchemaForm schema={simpleSchema} selective>
					<NowSchemaField name="name" disabled />
				</NowSchemaForm>,
			);
			expect(vi.mocked(dispatchWidget)).toHaveBeenCalledWith(
				expect.any(Object),
				expect.objectContaining({ "ui:disabled": true }),
			);
		});

		it("applies description override via ui:description", () => {
			render(
				<NowSchemaForm schema={simpleSchema} selective>
					<NowSchemaField name="name" description="Help text" />
				</NowSchemaForm>,
			);
			expect(vi.mocked(dispatchWidget)).toHaveBeenCalledWith(
				expect.any(Object),
				expect.objectContaining({ "ui:description": "Help text" }),
			);
		});

		it("applies placeholder override via ui:placeholder", () => {
			render(
				<NowSchemaForm schema={simpleSchema} selective>
					<NowSchemaField name="name" placeholder="Enter name" />
				</NowSchemaForm>,
			);
			expect(vi.mocked(dispatchWidget)).toHaveBeenCalledWith(
				expect.any(Object),
				expect.objectContaining({ "ui:placeholder": "Enter name" }),
			);
		});

		it("merges base ui:options from ui.fields with NowSchemaField rows override", () => {
			const ui = { fields: { name: { "ui:options": { maxLength: 100 } } } };
			render(
				<NowSchemaForm schema={simpleSchema} ui={ui} selective>
					<NowSchemaField name="name" rows={4} />
				</NowSchemaForm>,
			);
			expect(vi.mocked(dispatchWidget)).toHaveBeenCalledWith(
				expect.any(Object),
				expect.objectContaining({
					"ui:options": expect.objectContaining({ maxLength: 100, rows: 4 }),
				}),
			);
		});

		it("applies widget override via ui:widget", () => {
			render(
				<NowSchemaForm schema={simpleSchema} selective>
					<NowSchemaField name="name" widget="textarea" />
				</NowSchemaForm>,
			);
			expect(vi.mocked(dispatchWidget)).toHaveBeenCalledWith(
				expect.any(Object),
				expect.objectContaining({ "ui:widget": "textarea" }),
			);
		});
	});

	describe("form-level readOnly", () => {
		it("defaults every field to ui:readonly when readOnly is set", () => {
			render(<NowSchemaForm schema={simpleSchema} readOnly />);
			for (const call of vi.mocked(dispatchWidget).mock.calls) {
				expect(call[1]).toEqual(
					expect.objectContaining({ "ui:readonly": true }),
				);
			}
		});

		it("lets a per-field ui:readonly:false override the form-level default", () => {
			render(
				<NowSchemaForm
					schema={simpleSchema}
					ui={{ fields: { name: { "ui:readonly": false } } }}
					readOnly
				/>,
			);
			// dispatchWidget is called as (schema, ui); find the "name" field by
			// its schema title. It keeps its explicit false — not forced read-only.
			const nameCall = vi
				.mocked(dispatchWidget)
				.mock.calls.find((c) => (c[0] as { title?: string })?.title === "Name");
			expect(nameCall?.[1]).toEqual(
				expect.objectContaining({ "ui:readonly": false }),
			);
		});
	});

	describe("form-level displayMode", () => {
		it("renders every field as plain read-only text when displayMode is 'display'", () => {
			const { container } = render(
				<NowSchemaForm
					schema={simpleSchema}
					data={{ name: "Alice", email: "alice@example.com" }}
					displayMode="display"
				/>,
			);
			// No interactive widgets are dispatched…
			expect(vi.mocked(dispatchWidget)).not.toHaveBeenCalled();
			// …each field shows its value as a read-only value instead.
			const values = container.querySelectorAll(".ds-form__readonly-value");
			expect(values).toHaveLength(2);
			expect((values[0] as HTMLInputElement).value).toBe("Alice");
			expect((values[1] as HTMLInputElement).value).toBe("alice@example.com");
		});

		it("renders an em dash for an empty field in display mode", () => {
			const { container } = render(
				<NowSchemaForm
					schema={simpleSchema}
					data={{ name: "", email: "" }}
					displayMode="display"
				/>,
			);
			expect(
				(
					container.querySelector(
						".ds-form__readonly-value",
					) as HTMLInputElement
				)?.value,
			).toBe("—");
		});
	});

	describe("submit without a handler", () => {
		it("does nothing when the form is submitted but no onSubmit handler is configured", () => {
			const { container } = render(<NowSchemaForm schema={simpleSchema} />);
			// fireEvent.submit bypasses the missing button; handleSubmit should return early
			fireEvent.submit(container.querySelector("form") as HTMLFormElement);
			expect(screen.queryByRole("button", { name: /save/i })).toBeNull();
		});
	});

	describe("NowSchemaField — extractOverrides edge cases", () => {
		it("ignores plain string children (non-elements) passed alongside NowSchemaField", () => {
			render(
				<NowSchemaForm schema={simpleSchema} selective>
					{"just a string"}
					<NowSchemaField name="name" />
				</NowSchemaForm>,
			);
			expect(screen.getByTestId("field-name")).toBeInTheDocument();
		});

		it("ignores non-NowSchemaField React elements passed alongside NowSchemaField", () => {
			render(
				<NowSchemaForm schema={simpleSchema} selective>
					<div />
					<NowSchemaField name="name" />
				</NowSchemaForm>,
			);
			expect(screen.getByTestId("field-name")).toBeInTheDocument();
		});

		it("warns and ignores a NowSchemaField with no name prop", () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			render(
				<NowSchemaForm schema={simpleSchema} selective>
					{React.createElement(NowSchemaField as React.ComponentType<any>, {})}
				</NowSchemaForm>,
			);
			expect(warn).toHaveBeenCalledWith(expect.stringContaining('"name" prop'));
			warn.mockRestore();
		});

		it("warns and ignores the second of two NowSchemaField elements with the same name", () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			render(
				<NowSchemaForm schema={simpleSchema} selective>
					<NowSchemaField name="name" />
					<NowSchemaField name="name" />
				</NowSchemaForm>,
			);
			expect(warn).toHaveBeenCalledWith(expect.stringContaining("Duplicate"));
			warn.mockRestore();
		});
	});

	describe("section layout", () => {
		const schemaWithLayout = {
			type: "object" as const,
			properties: {
				name: { type: "string" as const },
				email: { type: "string" as const },
			},
		};

		it("renders sections when ui.layout.sections is populated", () => {
			const ui = {
				layout: {
					sections: [
						{
							sysId: "sec1",
							caption: "",
							captionDisplay: "",
							rows: [[{ fields: ["name"] }]],
						},
					],
				},
			};
			const { container } = render(
				<NowSchemaForm schema={schemaWithLayout} ui={ui} />,
			);
			expect(container.querySelector(".ds-form__section")).toBeInTheDocument();
		});

		it("renders a tabbed layout for multiple captioned sections", () => {
			const ui = {
				layout: {
					sections: [
						{
							sysId: "sec1",
							caption: "Details",
							captionDisplay: "Details",
							rows: [[{ fields: ["name"] }]],
						},
						{
							sysId: "sec2",
							caption: "Contact",
							captionDisplay: "Contact",
							rows: [[{ fields: ["email"] }]],
						},
					],
				},
			};
			render(<NowSchemaForm schema={schemaWithLayout} ui={ui} />);
			expect(screen.getByRole("tablist")).toBeInTheDocument();
			expect(screen.getByRole("tab", { name: "Details" })).toBeInTheDocument();
			expect(screen.getByRole("tab", { name: "Contact" })).toBeInTheDocument();
		});

		it("warns and skips a section field that is not in the schema", () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			const ui = {
				layout: {
					sections: [
						{
							sysId: "sec1",
							caption: "",
							captionDisplay: "",
							rows: [[{ fields: ["nonexistent"] }]],
						},
					],
				},
			};
			render(<NowSchemaForm schema={simpleSchema} ui={ui} />);
			expect(warn).toHaveBeenCalledWith(expect.stringContaining("nonexistent"));
			warn.mockRestore();
		});

		it("treats the field as missing when schema has no properties object", () => {
			// Covers `schema.properties ?? {}` right-side branch in renderField.
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			const ui = {
				layout: {
					sections: [
						{
							sysId: "s1",
							caption: "",
							captionDisplay: "",
							rows: [[{ fields: ["name"] }]],
						},
					],
				},
			};
			render(<NowSchemaForm schema={{ type: "object" }} ui={ui} />);
			expect(warn).toHaveBeenCalledWith(expect.stringContaining("name"));
			warn.mockRestore();
		});

		it("marks fields as required or optional per schema.required in section layout", () => {
			// Covers Array.isArray(schema.required) TRUE + includes() TRUE and FALSE.
			const schemaWithRequired = {
				type: "object" as const,
				required: ["name"],
				properties: {
					name: { type: "string" as const },
					email: { type: "string" as const },
				},
			};
			const ui = {
				layout: {
					sections: [
						{
							sysId: "s1",
							caption: "",
							captionDisplay: "",
							rows: [[{ fields: ["name", "email"] }]],
						},
					],
				},
			};
			render(<NowSchemaForm schema={schemaWithRequired} ui={ui} />);
			expect(screen.getByTestId("field-name")).toBeInTheDocument();
			expect(screen.getByTestId("field-email")).toBeInTheDocument();
		});

		it("uses the section index as key when a primary section has no sysId", () => {
			const ui = {
				layout: {
					sections: [
						{
							sysId: "",
							caption: "",
							captionDisplay: "",
							rows: [[{ fields: ["name"] }]],
						},
					],
				},
			};
			const { container } = render(
				<NowSchemaForm schema={simpleSchema} ui={ui} />,
			);
			expect(container.querySelector(".ds-form__section")).toBeInTheDocument();
		});

		it("uses 'section-1' as key when a single tab section has no sysId", () => {
			const ui = {
				layout: {
					sections: [
						{
							sysId: "",
							caption: "Details",
							captionDisplay: "Details",
							rows: [[{ fields: ["name"] }]],
						},
					],
				},
			};
			const { container } = render(
				<NowSchemaForm schema={simpleSchema} ui={ui} />,
			);
			expect(container.querySelector("legend")).toHaveTextContent("Details");
		});

		it("uses the tab index as key when multiple tab sections have no sysId", () => {
			const ui = {
				layout: {
					sections: [
						{
							sysId: "",
							caption: "Details",
							captionDisplay: "Details",
							rows: [[{ fields: ["name"] }]],
						},
						{
							sysId: "",
							caption: "Contact",
							captionDisplay: "Contact",
							rows: [[{ fields: ["email"] }]],
						},
					],
				},
			};
			render(<NowSchemaForm schema={simpleSchema} ui={ui} />);
			expect(screen.getByRole("tablist")).toBeInTheDocument();
			expect(screen.getByRole("tab", { name: "Details" })).toBeInTheDocument();
		});

		it("renders a fieldset with legend for a single captioned section", () => {
			const ui = {
				layout: {
					sections: [
						{
							sysId: "sec1",
							caption: "Details",
							captionDisplay: "Details",
							rows: [[{ fields: ["name"] }]],
						},
					],
				},
			};
			const { container } = render(
				<NowSchemaForm schema={schemaWithLayout} ui={ui} />,
			);
			expect(container.querySelector("legend")).toHaveTextContent("Details");
		});
	});
});

/* ─── table mode ─── */

describe("NowSchemaForm — table mode", () => {
	it("shows a loading indicator while form is null", () => {
		vi.mocked(useGlideForm).mockReturnValue({
			form: null,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		render(<NowSchemaForm table="incident" sysId="abc123" />);
		expect(screen.getByText(/loading/i)).toBeInTheDocument();
	});

	it("shows an error message when useGlideForm returns an error", () => {
		vi.mocked(useGlideForm).mockReturnValue({
			form: null,
			error: "Not found",
			reload: vi.fn().mockResolvedValue(undefined),
		});
		render(<NowSchemaForm table="incident" sysId="abc123" />);
		expect(screen.getByText(/Not found/)).toBeInTheDocument();
	});

	it("renders the form once the form data arrives", () => {
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "Loaded Name", email: "" } }),
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		render(<NowSchemaForm table="incident" sysId="abc123" />);
		expect(screen.getByTestId("field-name")).toHaveValue("Loaded Name");
	});

	it("calls useGlideForm with the given table and sysId", () => {
		render(<NowSchemaForm table="incident" sysId="abc123" />);
		expect(vi.mocked(useGlideForm)).toHaveBeenCalledWith(
			"incident",
			"abc123",
			undefined,
		);
	});

	it("passes the view option to useGlideForm when the view prop is set", () => {
		render(<NowSchemaForm table="incident" sysId="abc123" view="mobile" />);
		expect(vi.mocked(useGlideForm)).toHaveBeenCalledWith("incident", "abc123", {
			view: "mobile",
		});
	});

	it("renders a Save button in table mode (default save is wired)", () => {
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		render(<NowSchemaForm table="incident" sysId="abc123" />);
		expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
	});

	it("updates internal data when a field changes in table mode", () => {
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "", email: "" } }),
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		render(<NowSchemaForm table="incident" sysId="abc123" />);
		fireEvent.change(screen.getByTestId("field-name"), {
			target: { value: "Alice" },
		});
		expect(screen.getByTestId("field-name")).toHaveValue("Alice");
	});

	it("calls submit then reload when the table-mode form is saved", async () => {
		const submit = vi.fn().mockResolvedValue(undefined);
		const reload = vi.fn().mockResolvedValue(undefined);
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "", email: "" } }),
			error: null,
			reload,
		});
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit,
			status: "idle",
			error: null,
		});
		const { container } = render(
			<NowSchemaForm table="incident" sysId="abc123" />,
		);
		fireEvent.submit(container.querySelector("form") as HTMLFormElement);
		await waitFor(() => {
			expect(submit).toHaveBeenCalledWith({ name: "", email: "" });
			expect(reload).toHaveBeenCalled();
		});
	});

	it("runs onSubmit then the Glide save when onSubmit does not call preventDefault", async () => {
		const submit = vi.fn().mockResolvedValue(undefined);
		const reload = vi.fn().mockResolvedValue(undefined);
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			error: null,
			reload,
		});
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit,
			status: "idle",
			error: null,
		});
		const onSubmit = vi.fn(); // does not call preventDefault
		const { container } = render(
			<NowSchemaForm table="incident" sysId="abc123" onSubmit={onSubmit} />,
		);
		fireEvent.submit(container.querySelector("form") as HTMLFormElement);
		await waitFor(() => {
			expect(onSubmit).toHaveBeenCalled();
			expect(submit).toHaveBeenCalled();
		});
	});

	it("skips the Glide save when onSubmit calls preventDefault", async () => {
		const submit = vi.fn().mockResolvedValue(undefined);
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit,
			status: "idle",
			error: null,
		});
		const onSubmit = vi.fn(
			({ preventDefault }: { preventDefault: () => void }) => {
				preventDefault();
			},
		);
		const { container } = render(
			<NowSchemaForm table="incident" sysId="abc123" onSubmit={onSubmit} />,
		);
		fireEvent.submit(container.querySelector("form") as HTMLFormElement);
		await waitFor(() => expect(onSubmit).toHaveBeenCalled());
		expect(submit).not.toHaveBeenCalled();
	});
});
