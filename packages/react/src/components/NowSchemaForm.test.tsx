import {
	act,
	fireEvent,
	render,
	screen,
	waitFor,
	within,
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

vi.mock("../hooks/useGlideDelete", () => ({
	useGlideDelete: vi.fn(),
}));

vi.mock("../hooks/useGlideActions", () => ({
	useGlideActions: vi.fn(),
}));

// Keep the real core (walkSchema, serializeFormFields, …) but stub the
// UI-action execution so platform-action clicks don't hit the network.
vi.mock("@servicenow/core-components", async (importOriginal) => {
	const actual =
		await importOriginal<typeof import("@servicenow/core-components")>();
	return { ...actual, executeFormAction: vi.fn().mockResolvedValue({}) };
});

import {
	executeFormAction,
	type FormActionsResult,
	type LoadGlideFormResult,
	type WidgetContext,
} from "@servicenow/core-components";
import { useGlideActions } from "../hooks/useGlideActions";
import { useGlideDelete } from "../hooks/useGlideDelete";
import { useGlideForm } from "../hooks/useGlideForm";
import { useGlideSubmit } from "../hooks/useGlideSubmit";
import { dispatchWidget } from "../registry";
import { NowSchemaField } from "./NowSchemaField";
import { NowSchemaForm, UnknownFieldError } from "./NowSchemaForm";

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
		actions: null,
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
	vi.mocked(useGlideDelete).mockReturnValue({
		remove: vi.fn().mockResolvedValue(undefined),
		status: "idle",
		error: null,
	});
	vi.mocked(useGlideActions).mockReturnValue({
		actions: null,
		loading: false,
		error: null,
		reload: vi.fn().mockResolvedValue(undefined),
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

		it("marks fields read-only while an async submit is in flight", async () => {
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
			const submitCalls = vi.mocked(dispatchWidget).mock.calls;
			const uiWhileSubmitting = submitCalls[submitCalls.length - 1][1];
			expect(uiWhileSubmitting).toEqual(
				expect.objectContaining({ "ui:readonly": true }),
			);

			await act(async () => {
				resolve();
			});
			const callsAfterSubmit = vi.mocked(dispatchWidget).mock.calls;
			const uiAfterSubmit = callsAfterSubmit[callsAfterSubmit.length - 1][1];
			expect(uiAfterSubmit).not.toEqual(
				expect.objectContaining({ "ui:readonly": true }),
			);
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

	describe("actions footer", () => {
		it("renders a Cancel button when onCancel is provided and calls it", async () => {
			const onCancel = vi.fn();
			render(<NowSchemaForm schema={simpleSchema} onCancel={onCancel} />);
			const cancel = screen.getByRole("button", { name: "Cancel" });
			await act(async () => {
				fireEvent.click(cancel);
			});
			expect(onCancel).toHaveBeenCalledOnce();
		});

		it("does not render Delete in schema mode without onDelete", () => {
			render(<NowSchemaForm schema={simpleSchema} onSubmit={vi.fn()} />);
			expect(
				screen.queryByRole("button", { name: "Delete" }),
			).not.toBeInTheDocument();
		});

		it("renders Delete in schema mode when onDelete is provided and runs it after AlertDialog confirm", async () => {
			const onDelete = vi.fn();
			render(
				<NowSchemaForm
					schema={simpleSchema}
					data={{ name: "Bob", email: "" }}
					onChange={vi.fn()}
					onDelete={onDelete}
				/>,
			);
			// Clicking Delete opens a confirmation dialog rather than running.
			fireEvent.click(screen.getByRole("button", { name: "Delete" }));
			const dialog = await screen.findByRole("alertdialog");
			expect(
				within(dialog).getByText("Delete this record?"),
			).toBeInTheDocument();
			expect(onDelete).not.toHaveBeenCalled();
			// Confirm inside the dialog runs the handler.
			fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));
			await waitFor(() => expect(onDelete).toHaveBeenCalledOnce());
			expect(onDelete).toHaveBeenCalledWith(
				expect.objectContaining({
					data: { name: "Bob", email: "" },
					preventDefault: expect.any(Function),
				}),
			);
		});

		it("does not run a confirmed action when the user cancels the dialog", async () => {
			const onDelete = vi.fn();
			render(<NowSchemaForm schema={simpleSchema} onDelete={onDelete} />);
			fireEvent.click(screen.getByRole("button", { name: "Delete" }));
			const dialog = await screen.findByRole("alertdialog");
			fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
			expect(onDelete).not.toHaveBeenCalled();
		});

		it("hides Delete in create mode", () => {
			render(
				<NowSchemaForm
					schema={simpleSchema}
					mode="create"
					onDelete={vi.fn()}
				/>,
			);
			expect(
				screen.queryByRole("button", { name: "Delete" }),
			).not.toBeInTheDocument();
		});

		it("renders a fully custom action set via the actions prop", async () => {
			const onClick = vi.fn();
			render(
				<NowSchemaForm
					schema={simpleSchema}
					actions={[{ name: "ping", label: "Ping", onClick }]}
				/>,
			);
			expect(
				screen.queryByRole("button", { name: "Save" }),
			).not.toBeInTheDocument();
			await act(async () => {
				fireEvent.click(screen.getByRole("button", { name: "Ping" }));
			});
			expect(onClick).toHaveBeenCalledOnce();
		});

		it("surfaces an error thrown by a non-submit action", async () => {
			const onCancel = vi.fn(() => {
				throw new Error("cancel failed");
			});
			render(<NowSchemaForm schema={simpleSchema} onCancel={onCancel} />);
			fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
			await waitFor(() =>
				expect(screen.getByText("cancel failed")).toBeInTheDocument(),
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

	it("renders a Delete button by default in table mode (existing record)", () => {
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		render(<NowSchemaForm table="incident" sysId="abc123" />);
		expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
	});

	it("suppresses the Delete button when deletable is false", () => {
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		render(<NowSchemaForm table="incident" sysId="abc123" deletable={false} />);
		expect(
			screen.queryByRole("button", { name: "Delete" }),
		).not.toBeInTheDocument();
	});

	it("runs the Glide delete then onDeleted when Delete is clicked", async () => {
		const remove = vi.fn().mockResolvedValue(undefined);
		const onDeleted = vi.fn();
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		vi.mocked(useGlideDelete).mockReturnValue({
			remove,
			status: "idle",
			error: null,
		});
		render(
			<NowSchemaForm table="incident" sysId="abc123" onDeleted={onDeleted} />,
		);
		fireEvent.click(screen.getByRole("button", { name: "Delete" }));
		const dialog = await screen.findByRole("alertdialog");
		fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));
		await waitFor(() => {
			expect(remove).toHaveBeenCalledOnce();
			expect(onDeleted).toHaveBeenCalledOnce();
		});
	});

	it("skips the Glide delete when onDelete calls preventDefault", async () => {
		const remove = vi.fn().mockResolvedValue(undefined);
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		vi.mocked(useGlideDelete).mockReturnValue({
			remove,
			status: "idle",
			error: null,
		});
		const onDelete = vi.fn(
			({ preventDefault }: { preventDefault: () => void }) => {
				preventDefault();
			},
		);
		render(
			<NowSchemaForm table="incident" sysId="abc123" onDelete={onDelete} />,
		);
		fireEvent.click(screen.getByRole("button", { name: "Delete" }));
		const dialog = await screen.findByRole("alertdialog");
		fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));
		await waitFor(() => expect(onDelete).toHaveBeenCalled());
		expect(remove).not.toHaveBeenCalled();
	});

	it("treats sysId '-1' as create mode and hides Delete", () => {
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		render(<NowSchemaForm table="incident" sysId="-1" />);
		expect(
			screen.queryByRole("button", { name: "Delete" }),
		).not.toBeInTheDocument();
	});

	describe("create mode (no sysId)", () => {
		it("renders a Create button (not Save) and no Delete", () => {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult(),
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			render(<NowSchemaForm table="incident" />);
			expect(
				screen.getByRole("button", { name: "Create" }),
			).toBeInTheDocument();
			expect(
				screen.queryByRole("button", { name: "Save" }),
			).not.toBeInTheDocument();
			expect(
				screen.queryByRole("button", { name: "Delete" }),
			).not.toBeInTheDocument();
		});

		it("loads the create layout via the '-1' sentinel", () => {
			render(<NowSchemaForm table="incident" />);
			expect(vi.mocked(useGlideForm)).toHaveBeenCalledWith(
				"incident",
				"-1",
				undefined,
			);
		});

		it("inserts then calls onCreated with the new sysId, without reloading", async () => {
			const reload = vi.fn().mockResolvedValue(undefined);
			const submit = vi.fn().mockResolvedValue({ sysId: "new99" });
			const onCreated = vi.fn();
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
			const { container } = render(
				<NowSchemaForm table="incident" onCreated={onCreated} />,
			);
			fireEvent.submit(container.querySelector("form") as HTMLFormElement);
			await waitFor(() => {
				expect(submit).toHaveBeenCalled();
				expect(onCreated).toHaveBeenCalledWith("new99");
			});
			expect(reload).not.toHaveBeenCalled();
		});
	});

	describe("platform UI actions", () => {
		function actionsResult(
			buttons: FormActionsResult["buttons"],
		): FormActionsResult {
			return { buttons, links: [], contextMenu: [] };
		}

		it("renders fetched platform actions and filters the platform save verb", () => {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult(),
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			vi.mocked(useGlideActions).mockReturnValue({
				actions: actionsResult([
					{
						id: "a2",
						name: "Save",
						actionName: "sysverb_update_and_stay",
						order: 0,
						formStyle: "primary",
					},
					{
						id: "a1",
						name: "Resolve",
						actionName: "resolve_incident",
						order: 100,
						formStyle: null,
					},
				]),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			render(<NowSchemaForm table="incident" sysId="abc123" />);
			expect(
				screen.getByRole("button", { name: "Resolve" }),
			).toBeInTheDocument();
			// The platform's own save verb is filtered; only the built-in Save remains.
			expect(screen.getAllByRole("button", { name: "Save" })).toHaveLength(1);
		});

		it("executes a server action then reloads the record and the action set", async () => {
			const reload = vi.fn().mockResolvedValue(undefined);
			const reloadActions = vi.fn().mockResolvedValue(undefined);
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult(),
				error: null,
				reload,
			});
			vi.mocked(useGlideActions).mockReturnValue({
				actions: actionsResult([
					{
						id: "a1",
						name: "Resolve",
						actionName: "resolve_incident",
						order: 1,
						formStyle: null,
					},
				]),
				loading: false,
				error: null,
				reload: reloadActions,
			});
			render(<NowSchemaForm table="incident" sysId="abc123" />);
			fireEvent.click(screen.getByRole("button", { name: "Resolve" }));
			await waitFor(() => {
				expect(vi.mocked(executeFormAction)).toHaveBeenCalledWith(
					expect.objectContaining({
						actionId: "a1",
						table: "incident",
						sysId: "abc123",
					}),
				);
				expect(reload).toHaveBeenCalled();
				expect(reloadActions).toHaveBeenCalled();
			});
		});

		it("skips fetching platform actions when platformActions is false", () => {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult(),
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			render(
				<NowSchemaForm
					table="incident"
					sysId="abc123"
					platformActions={false}
				/>,
			);
			expect(vi.mocked(useGlideActions)).toHaveBeenCalledWith(
				"incident",
				"abc123",
				expect.objectContaining({ enabled: false }),
			);
		});
	});
});

/* ─── validation ─── */

describe("NowSchemaForm — validation", () => {
	const requiredSchema = {
		type: "object" as const,
		required: ["name"],
		properties: {
			name: { type: "string" as const, title: "Name" },
			email: { type: "string" as const, format: "email", title: "Email" },
		},
	};

	function submit(container: HTMLElement) {
		fireEvent.submit(container.querySelector("form") as HTMLFormElement);
	}

	it("blocks submit and surfaces field + summary errors for an empty required field", async () => {
		const onSubmit = vi.fn();
		const { container } = render(
			<NowSchemaForm
				schema={requiredSchema}
				data={{ name: "", email: "" }}
				onChange={vi.fn()}
				onSubmit={onSubmit}
			/>,
		);
		submit(container);
		await waitFor(() =>
			expect(screen.getByText("This field is required")).toBeInTheDocument(),
		);
		expect(
			screen.getByText(/mandatory fields are not filled in: Name/),
		).toBeInTheDocument();
		expect(onSubmit).not.toHaveBeenCalled();
	});

	it("does not block submit on an empty required field when the form is form-level readOnly", async () => {
		const onSubmit = vi.fn();
		const { container } = render(
			<NowSchemaForm
				schema={requiredSchema}
				data={{ name: "", email: "" }}
				onChange={vi.fn()}
				onSubmit={onSubmit}
				readOnly
			/>,
		);
		submit(container);
		await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
		expect(
			screen.queryByText("This field is required"),
		).not.toBeInTheDocument();
	});

	it("does not block submit on an empty required field with a <NowSchemaField readOnly> override", async () => {
		const onSubmit = vi.fn();
		const { container } = render(
			<NowSchemaForm
				schema={requiredSchema}
				data={{ name: "", email: "" }}
				onChange={vi.fn()}
				onSubmit={onSubmit}
			>
				<NowSchemaField name="name" readOnly />
				<NowSchemaField name="email" />
			</NowSchemaForm>,
		);
		submit(container);
		await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
		expect(
			screen.queryByText("This field is required"),
		).not.toBeInTheDocument();
	});

	it("submits when validation passes", async () => {
		const onSubmit = vi.fn();
		const { container } = render(
			<NowSchemaForm
				schema={requiredSchema}
				data={{ name: "Alice", email: "a@b.com" }}
				onChange={vi.fn()}
				onSubmit={onSubmit}
			/>,
		);
		submit(container);
		await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
	});

	it("blocks submit on a JSON-Schema constraint violation", async () => {
		const onSubmit = vi.fn();
		const { container } = render(
			<NowSchemaForm
				schema={requiredSchema}
				data={{ name: "Alice", email: "nope" }}
				onChange={vi.fn()}
				onSubmit={onSubmit}
			/>,
		);
		submit(container);
		await waitFor(() =>
			expect(
				screen.getByText("Enter a valid email address"),
			).toBeInTheDocument(),
		);
		expect(
			screen.getByText(/fields contain errors: Email/),
		).toBeInTheDocument();
		expect(onSubmit).not.toHaveBeenCalled();
	});

	it("clears a field's error once it is edited", async () => {
		const { container } = render(
			<NowSchemaForm
				schema={requiredSchema}
				defaultData={{ name: "", email: "" }}
				onSubmit={vi.fn()}
			/>,
		);
		submit(container);
		await waitFor(() =>
			expect(screen.getByText("This field is required")).toBeInTheDocument(),
		);
		fireEvent.change(screen.getByTestId("field-name"), {
			target: { value: "Bob" },
		});
		await waitFor(() =>
			expect(
				screen.queryByText("This field is required"),
			).not.toBeInTheDocument(),
		);
	});

	it("keeps the summary banner up until every invalid field is fixed, then clears it", async () => {
		const { container } = render(
			<NowSchemaForm
				schema={requiredSchema}
				defaultData={{ name: "", email: "nope" }}
				onSubmit={vi.fn()}
			/>,
		);
		submit(container);
		await waitFor(() =>
			expect(screen.getByText("This field is required")).toBeInTheDocument(),
		);
		expect(screen.getByText("Enter a valid email address")).toBeInTheDocument();

		// Fix only `name` — its own error clears, but `email` is still invalid,
		// so the aggregate summary must stay up (not vanish entirely).
		fireEvent.change(screen.getByTestId("field-name"), {
			target: { value: "Bob" },
		});
		await waitFor(() =>
			expect(
				screen.queryByText("This field is required"),
			).not.toBeInTheDocument(),
		);
		expect(screen.getByText("Enter a valid email address")).toBeInTheDocument();
		expect(
			screen.getByText(/fields contain errors: Email/),
		).toBeInTheDocument();

		// Now fix the last remaining invalid field — with fieldErrors empty,
		// the summary banner should finally clear too.
		fireEvent.change(screen.getByTestId("field-email"), {
			target: { value: "bob@example.com" },
		});
		await waitFor(() =>
			expect(
				screen.queryByText("Enter a valid email address"),
			).not.toBeInTheDocument(),
		);
		expect(
			screen.queryByText(/fields contain errors: Email/),
		).not.toBeInTheDocument();
	});

	it("does not clear a field's error when controlled without onChange (update can't apply)", async () => {
		const { container } = render(
			<NowSchemaForm
				schema={requiredSchema}
				data={{ name: "", email: "" }}
				onSubmit={vi.fn()}
			/>,
		);
		submit(container);
		await waitFor(() =>
			expect(screen.getByText("This field is required")).toBeInTheDocument(),
		);
		fireEvent.change(screen.getByTestId("field-name"), {
			target: { value: "Bob" },
		});
		expect(screen.getByText("This field is required")).toBeInTheDocument();
		expect(screen.getByTestId("field-name")).toHaveValue("");
	});

	it("lets onSubmit surface custom errors via setFieldErrors and block via preventDefault", async () => {
		// Built-in validation passes (all filled), then onSubmit adds a custom
		// error and stops the save.
		const onSubmit = vi.fn(
			(e: {
				setFieldErrors: (x: Record<string, string[]>) => void;
				preventDefault: () => void;
			}) => {
				e.setFieldErrors({ email: ["Already registered"] });
				e.preventDefault();
			},
		);
		const { container } = render(
			<NowSchemaForm
				schema={simpleSchema}
				data={{ name: "Alice", email: "a@b.com" }}
				onChange={vi.fn()}
				onSubmit={onSubmit}
			/>,
		);
		submit(container);
		await waitFor(() =>
			expect(screen.getByText("Already registered")).toBeInTheDocument(),
		);
		expect(onSubmit).toHaveBeenCalledOnce();
	});

	it("exposes the engine's validateField on the submit event", async () => {
		let emailErrors: string[] | undefined;
		const onSubmit = vi.fn(
			async (e: { validateField: (n: string) => Promise<string[]> }) => {
				emailErrors = await e.validateField("email");
			},
		);
		const { container } = render(
			<NowSchemaForm
				schema={requiredSchema}
				data={{ name: "Alice", email: "a@b.com" }}
				onChange={vi.fn()}
				onSubmit={onSubmit}
			/>,
		);
		submit(container);
		await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
		expect(emailErrors).toEqual([]); // valid email → no errors
	});

	it("throws UnknownFieldError from validateField for a name not in the form", async () => {
		let caught: unknown;
		const onSubmit = vi.fn(
			async (e: { validateField: (n: string) => Promise<string[]> }) => {
				try {
					await e.validateField("nonexistent");
				} catch (err) {
					caught = err;
				}
			},
		);
		const { container } = render(
			<NowSchemaForm
				schema={requiredSchema}
				data={{ name: "Alice", email: "a@b.com" }}
				onChange={vi.fn()}
				onSubmit={onSubmit}
			/>,
		);
		submit(container);
		await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
		expect(caught).toBeInstanceOf(UnknownFieldError);
	});

	it("clears a standalone setFormMessages banner (no matching fieldErrors) on the next field edit", async () => {
		const onSubmit = vi.fn(
			(e: {
				setFormMessages: (
					x: { message: string; level: "error" | "info" | "warning" }[],
				) => void;
				preventDefault: () => void;
			}) => {
				e.setFormMessages([
					{ message: "Locked-out user cannot be Active", level: "error" },
				]);
				e.preventDefault();
			},
		);
		const onChange = vi.fn();
		const { container, rerender } = render(
			<NowSchemaForm
				schema={simpleSchema}
				data={{ name: "Alice", email: "a@b.com" }}
				onChange={onChange}
				onSubmit={onSubmit}
			/>,
		);
		submit(container);
		await waitFor(() =>
			expect(
				screen.getByText("Locked-out user cannot be Active"),
			).toBeInTheDocument(),
		);
		fireEvent.change(screen.getByDisplayValue("Alice"), {
			target: { value: "Bob" },
		});
		const lastCall = onChange.mock.calls.at(-1);
		if (!lastCall) throw new Error("onChange was not called");
		const [nextData] = lastCall;
		rerender(
			<NowSchemaForm
				schema={simpleSchema}
				data={nextData}
				onChange={onChange}
				onSubmit={onSubmit}
			/>,
		);
		await waitFor(() =>
			expect(
				screen.queryByText("Locked-out user cannot be Active"),
			).not.toBeInTheDocument(),
		);
	});

	it("merges independent setFieldErrors calls instead of the second clobbering the first", async () => {
		const onSubmit = vi.fn(
			(e: {
				setFieldErrors: (x: Record<string, string[]>) => void;
				preventDefault: () => void;
			}) => {
				e.setFieldErrors({ name: ["Name taken"] });
				e.setFieldErrors({ email: ["Already registered"] });
				e.preventDefault();
			},
		);
		const { container } = render(
			<NowSchemaForm
				schema={simpleSchema}
				data={{ name: "Alice", email: "a@b.com" }}
				onChange={vi.fn()}
				onSubmit={onSubmit}
			/>,
		);
		submit(container);
		await waitFor(() =>
			expect(screen.getByText("Name taken")).toBeInTheDocument(),
		);
		expect(screen.getByText("Already registered")).toBeInTheDocument();
	});

	it("appends independent setFormMessages calls instead of the second replacing the first", async () => {
		const onSubmit = vi.fn(
			(e: {
				setFormMessages: (
					x: { message: string; level: "error" | "info" | "warning" }[],
				) => void;
				preventDefault: () => void;
			}) => {
				e.setFormMessages([{ message: "Check A failed", level: "error" }]);
				e.setFormMessages([{ message: "Check B failed", level: "error" }]);
				e.preventDefault();
			},
		);
		const { container } = render(
			<NowSchemaForm
				schema={simpleSchema}
				data={{ name: "Alice", email: "a@b.com" }}
				onChange={vi.fn()}
				onSubmit={onSubmit}
			/>,
		);
		submit(container);
		await waitFor(() =>
			expect(screen.getByText("Check A failed")).toBeInTheDocument(),
		);
		expect(screen.getByText("Check B failed")).toBeInTheDocument();
	});

	it("runs a field-level validate from <NowSchemaField> and blocks submit", async () => {
		const onSubmit = vi.fn();
		const { container } = render(
			<NowSchemaForm
				schema={simpleSchema}
				data={{ name: "bad", email: "" }}
				onChange={vi.fn()}
				onSubmit={onSubmit}
			>
				<NowSchemaField
					name="name"
					validate={({ value }) => (value === "bad" ? "Name is taken" : null)}
				/>
			</NowSchemaForm>,
		);
		submit(container);
		await waitFor(() =>
			expect(screen.getByText("Name is taken")).toBeInTheDocument(),
		);
		expect(onSubmit).not.toHaveBeenCalled();
	});

	it("validates a dependent-choice field against its live-reported options, not the schema's static list", async () => {
		// A stable reference (not a fresh literal per effect run) — matches how
		// useDependentChoices returns a stable `options` value in the real
		// widgets, which is what lets setFieldOptions's dedup check stop the
		// effect from re-firing every render.
		const liveOptions = [{ value: "disk", label: "Disk" }];
		// Simulates what Select.tsx/Radio.tsx do for a real dependent choice
		// field: report a live option list via ctx.setOptions once mounted.
		function LiveOptionsField({ ctx }: { ctx: WidgetContext }) {
			React.useEffect(() => {
				ctx.setOptions?.(liveOptions);
			}, [ctx.setOptions]);
			return (
				<input
					data-testid={`field-${ctx.name}`}
					name={ctx.name}
					value={String(ctx.value ?? "")}
					onChange={(e) => ctx.setValue(e.target.value)}
				/>
			);
		}
		vi.mocked(dispatchWidget).mockReturnValue((ctx) => (
			<LiveOptionsField ctx={ctx} />
		));

		const onSubmit = vi.fn();
		const dependentSchema = {
			type: "object" as const,
			properties: {
				subcategory: {
					type: "string" as const,
					// Static, load-time list — "disk" isn't in it. A live re-fetch
					// (reported via ctx.setOptions) would allow it.
					oneOf: [{ const: "lan", title: "LAN" }],
				},
			},
		};
		const { container } = render(
			<NowSchemaForm
				schema={dependentSchema}
				data={{ subcategory: "disk" }}
				onChange={vi.fn()}
				onSubmit={onSubmit}
			/>,
		);
		await waitFor(() => expect(screen.getByTestId("field-subcategory")));
		submit(container);
		await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
		expect(screen.queryByText("Select a valid option")).not.toBeInTheDocument();
	});
});

/* ─── data-type validators (table mode) ─── */

describe("NowSchemaForm — data-type validators", () => {
	// A ph_number field: the built-in data-type rule validates it by internal
	// type — no fetched scripts, no wiring.
	const phoneSchema = {
		type: "object" as const,
		properties: {
			mobile_phone: {
				type: "string",
				title: "Mobile phone",
				"x-snc-internal-type": "ph_number",
			} as any,
		},
	};

	it("blocks submit when the built-in ph_number rule rejects the value, and passes once fixed", async () => {
		const submit = vi.fn().mockResolvedValue({});
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit,
			status: "idle",
			error: null,
		});
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({
				schema: phoneSchema,
				data: { mobile_phone: "abc" },
			}),
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});

		const { container } = render(
			<NowSchemaForm table="incident" sysId="abc123" />,
		);

		fireEvent.submit(container.querySelector("form") as HTMLFormElement);
		await waitFor(() =>
			expect(screen.getByText("Invalid number")).toBeInTheDocument(),
		);
		expect(submit).not.toHaveBeenCalled();

		// Fix the value → rule passes → default save runs.
		fireEvent.change(screen.getByTestId("field-mobile_phone"), {
			target: { value: "555-1234" },
		});
		fireEvent.submit(container.querySelector("form") as HTMLFormElement);
		await waitFor(() => expect(submit).toHaveBeenCalled());
	});
});
