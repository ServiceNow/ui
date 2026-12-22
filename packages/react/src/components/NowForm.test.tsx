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

vi.mock("../widgets/index", () => ({
	resolveWidget: vi.fn(),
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

// Keep the real core (walkSchema, serializeFormFields, …) but stub the calls
// that would hit the network — UI-action execution and data-lookup recompute.
vi.mock("@servicenow/ui-sdk", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@servicenow/ui-sdk")>();
	return {
		...actual,
		executeFormAction: vi.fn().mockResolvedValue({}),
		runDataLookup: vi.fn().mockResolvedValue([]),
	};
});

import {
	executeFormAction,
	type FormActionsResult,
	GlideWriteFailure,
	type LoadGlideFormResult,
	runDataLookup,
	type WidgetContext,
} from "@servicenow/ui-sdk";
import { useGlideActions } from "../hooks/useGlideActions";
import { useGlideDelete } from "../hooks/useGlideDelete";
import { useGlideForm } from "../hooks/useGlideForm";
import { type SubmitResult, useGlideSubmit } from "../hooks/useGlideSubmit";
import { resolveWidget } from "../widgets/index";
import { NowField } from "./NowField";
import {
	NowForm,
	NowFormActions,
	NowFormProvider,
	UnknownFieldError,
	useFormDirty,
} from "./NowForm";

function DirtyProbe() {
	const dirty = useFormDirty();
	return (
		<div data-testid="dirty-probe">
			{String(dirty?.isDirty)}:{(dirty?.dirtyFields ?? []).join(",")}
		</div>
	);
}

/**
 * What `useGlideSubmit`'s `submit` really resolves with. The form reads
 * `status` off it to tell a clean save from one the server partly rewrote, so a
 * mock resolving `undefined` would not exercise the same path.
 */
function submitResult(overrides: Partial<SubmitResult> = {}): SubmitResult {
	return {
		status: "success",
		fieldErrors: {},
		fieldWriteErrors: [],
		serverValues: {},
		serverMessages: [],
		...overrides,
	};
}

/** Submit the rendered form, narrowing the query result rather than casting it. */
function submitForm(container: HTMLElement) {
	const form = container.querySelector("form");
	if (!form) throw new Error("expected a <form> to be rendered");
	fireEvent.submit(form);
}

/** A query whose miss should read as a failed expectation, not a null deref. */
function required(root: ParentNode, selector: string): Element {
	const el = root.querySelector(selector);
	if (!el) throw new Error(`expected ${selector} to be rendered`);
	return el;
}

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

// The classic data-lookup case: impact drives a recompute of priority.
const lookupSchema = {
	type: "object" as const,
	properties: {
		impact: { type: "string" as const, title: "Impact" },
		priority: { type: "string" as const, title: "Priority" },
	},
};

const priorityLookupFields = [
	{ field: "impact", definitions: [{ name: "Priority", sysId: "dl_pri" }] },
];

beforeEach(() => {
	vi.mocked(resolveWidget).mockReturnValue(textWidget);
	vi.mocked(useGlideForm).mockReturnValue({
		form: null,
		loading: false,
		error: null,
		reload: vi.fn().mockResolvedValue(undefined),
	});
	vi.mocked(useGlideSubmit).mockReturnValue({
		submit: vi.fn().mockResolvedValue(submitResult()),
		status: "idle",
		error: null,
	});
	vi.mocked(useGlideDelete).mockReturnValue({
		remove: vi.fn().mockResolvedValue([]),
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

describe("NowForm — schema mode", () => {
	describe("field rendering", () => {
		it("renders fields derived from the schema via walkSchema", () => {
			render(<NowForm schema={simpleSchema} />);
			expect(screen.getByTestId("field-name")).toBeInTheDocument();
			expect(screen.getByTestId("field-email")).toBeInTheDocument();
		});

		it("passes the current value to each widget", () => {
			render(
				<NowForm
					schema={simpleSchema}
					data={{ name: "Alice", email: "alice@example.com" }}
				/>,
			);
			expect(screen.getByTestId("field-name")).toHaveValue("Alice");
			expect(screen.getByTestId("field-email")).toHaveValue(
				"alice@example.com",
			);
		});

		it("calls resolveWidget for each field", () => {
			render(<NowForm schema={simpleSchema} />);
			// By the schemas dispatched, not the call count: the form commits twice
			// on mount (the message renderers register their placements), so a count
			// would be asserting render passes rather than coverage.
			const dispatched = new Set(
				vi.mocked(resolveWidget).mock.calls.map((call) => call[0]?.title),
			);
			expect(dispatched).toEqual(new Set(["Name", "Email"]));
		});
	});

	describe("controlled mode", () => {
		it("calls onChange with the updated data when a field changes", () => {
			const onChange = vi.fn();
			render(
				<NowForm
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
				<NowForm schema={simpleSchema} defaultData={{ name: "Charlie" }} />,
			);
			expect(screen.getByTestId("field-name")).toHaveValue("Charlie");
		});

		it("updates internally without an onChange prop", () => {
			render(<NowForm schema={simpleSchema} defaultData={{ name: "" }} />);
			fireEvent.change(screen.getByTestId("field-name"), {
				target: { value: "Dave" },
			});
			expect(screen.getByTestId("field-name")).toHaveValue("Dave");
		});
	});

	describe("form element", () => {
		it("renders a <form> element with class ds-form", () => {
			const { container } = render(<NowForm schema={simpleSchema} />);
			expect(container.querySelector("form.ds-form")).toBeInTheDocument();
		});

		it("merges a custom className onto the form", () => {
			const { container } = render(
				<NowForm schema={simpleSchema} className="my-form" />,
			);
			expect(container.querySelector("form.my-form")).toBeInTheDocument();
		});

		it("sets noValidate on the form", () => {
			const { container } = render(<NowForm schema={simpleSchema} />);
			expect(container.querySelector("form")).toHaveAttribute("novalidate");
		});
	});

	describe("submit button", () => {
		it("does not render a submit button when no onSubmit is provided", () => {
			render(<NowForm schema={simpleSchema} />);
			expect(screen.queryByRole("button", { name: /save/i })).toBeNull();
		});

		it("renders a Save button when onSubmit is provided", () => {
			render(
				<NowForm
					schema={simpleSchema}
					actions={{ submit: { onSubmit: vi.fn() } }}
				/>,
			);
			expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
		});

		it("uses submitLabel for the button text", () => {
			render(
				<NowForm
					schema={simpleSchema}
					actions={{ submit: { onSubmit: vi.fn(), label: "Update" } }}
				/>,
			);
			expect(
				screen.getByRole("button", { name: "Update" }),
			).toBeInTheDocument();
		});

		it("calls onSubmit with the current data when the form is submitted", async () => {
			const onSubmit = vi.fn();
			const { container } = render(
				<NowForm
					schema={simpleSchema}
					data={{ name: "Alice", email: "a@b.com" }}
					actions={{ submit: { onSubmit } }}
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
				<NowForm schema={simpleSchema} actions={{ submit: { onSubmit } }} />,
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
				<NowForm schema={simpleSchema} actions={{ submit: { onSubmit } }} />,
			);
			fireEvent.submit(container.querySelector("form") as HTMLFormElement);
			await waitFor(() =>
				expect(
					screen.getByRole("button", { name: "Saving…" }),
				).toBeInTheDocument(),
			);
			const submitCalls = vi.mocked(resolveWidget).mock.calls;
			const uiWhileSubmitting = submitCalls[submitCalls.length - 1][1];
			expect(uiWhileSubmitting).toEqual(
				expect.objectContaining({ "ui:readonly": true }),
			);

			await act(async () => {
				resolve();
			});
			const callsAfterSubmit = vi.mocked(resolveWidget).mock.calls;
			const uiAfterSubmit = callsAfterSubmit[callsAfterSubmit.length - 1][1];
			expect(uiAfterSubmit).not.toEqual(
				expect.objectContaining({ "ui:readonly": true }),
			);
		});

		it("shows an error message when onSubmit throws", async () => {
			const onSubmit = vi.fn().mockRejectedValue(new Error("Server error"));
			const { container } = render(
				<NowForm schema={simpleSchema} actions={{ submit: { onSubmit } }} />,
			);
			fireEvent.submit(container.querySelector("form") as HTMLFormElement);
			await waitFor(() =>
				expect(screen.getByText("Server error")).toBeInTheDocument(),
			);
		});

		it("coerces non-Error submission failures to a string message", async () => {
			const onSubmit = vi.fn().mockRejectedValue("plain string error");
			const { container } = render(
				<NowForm schema={simpleSchema} actions={{ submit: { onSubmit } }} />,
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
			render(
				<NowForm schema={simpleSchema} actions={{ cancel: { onCancel } }} />,
			);
			const cancel = screen.getByRole("button", { name: "Cancel" });
			await act(async () => {
				fireEvent.click(cancel);
			});
			expect(onCancel).toHaveBeenCalledOnce();
		});

		it("does not render Delete in schema mode without onDelete", () => {
			render(
				<NowForm
					schema={simpleSchema}
					actions={{ submit: { onSubmit: vi.fn() } }}
				/>,
			);
			expect(
				screen.queryByRole("button", { name: "Delete" }),
			).not.toBeInTheDocument();
		});

		it("renders Delete in schema mode when onDelete is provided and runs it after AlertDialog confirm", async () => {
			const onDelete = vi.fn();
			render(
				<NowForm
					schema={simpleSchema}
					data={{ name: "Bob", email: "" }}
					onChange={vi.fn()}
					actions={{ delete: { onDelete } }}
				/>,
			);
			// Clicking Delete opens a confirmation dialog rather than running.
			fireEvent.click(screen.getByRole("button", { name: "Delete" }));
			const dialog = await screen.findByRole("alertdialog");
			expect(
				within(dialog).getByText("Delete this record"),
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
			render(
				<NowForm schema={simpleSchema} actions={{ delete: { onDelete } }} />,
			);
			fireEvent.click(screen.getByRole("button", { name: "Delete" }));
			const dialog = await screen.findByRole("alertdialog");
			fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
			expect(onDelete).not.toHaveBeenCalled();
		});

		it("returns focus to a custom action after its confirm is cancelled", async () => {
			render(
				<NowForm
					schema={simpleSchema}
					actions={{
						custom: [
							{
								name: "archive",
								label: "Archive",
								confirm: "Archive this desk?",
								onClick: vi.fn(),
							},
						],
					}}
				/>,
			);
			const archive = screen.getByRole("button", { name: "Archive" });
			archive.focus();
			fireEvent.click(archive);
			const dialog = await screen.findByRole("alertdialog");
			fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
			await waitFor(() => expect(archive).toHaveFocus());
		});

		it("titles a custom action's confirm with its label by default", async () => {
			render(
				<NowForm
					schema={simpleSchema}
					actions={{
						custom: [
							{
								name: "purge",
								label: "Purge history",
								confirm: "Removes every entry.",
								onClick: vi.fn(),
							},
						],
					}}
				/>,
			);
			fireEvent.click(screen.getByRole("button", { name: "Purge history" }));
			const dialog = await screen.findByRole("alertdialog");
			expect(within(dialog).getByRole("heading")).toHaveTextContent(
				"Purge history",
			);
		});

		it("confirms Delete with a primary button", async () => {
			render(
				<NowForm
					schema={simpleSchema}
					actions={{ delete: { onDelete: vi.fn() } }}
				/>,
			);
			expect(screen.getByRole("button", { name: "Delete" })).toHaveClass(
				"ds-button--negative",
			);
			fireEvent.click(screen.getByRole("button", { name: "Delete" }));
			const dialog = await screen.findByRole("alertdialog");
			expect(
				within(dialog).getByRole("button", { name: "Delete" }),
			).toHaveClass("ds-button--primary");
		});

		it("uses a custom action's confirmVariant when set", async () => {
			render(
				<NowForm
					schema={simpleSchema}
					actions={{
						custom: [
							{
								name: "purge",
								label: "Purge",
								variant: "negative",
								confirm: {
									title: "Purge?",
									description: "This removes the record for good.",
									confirmVariant: "negative",
								},
								onClick: vi.fn(),
							},
						],
					}}
				/>,
			);
			fireEvent.click(screen.getByRole("button", { name: "Purge" }));
			const dialog = await screen.findByRole("alertdialog");
			expect(within(dialog).getByRole("button", { name: "Purge" })).toHaveClass(
				"ds-button--negative",
			);
		});

		it("tags each button with its action name, forward action last", () => {
			render(
				<NowForm
					schema={simpleSchema}
					data={{ name: "Bob", email: "" }}
					onChange={vi.fn()}
					actions={{
						submit: { onSubmit: vi.fn() },
						delete: { onDelete: vi.fn() },
						cancel: { onCancel: vi.fn() },
					}}
				/>,
			);
			expect(
				screen.getAllByRole("button").map((b) => b.getAttribute("data-action")),
			).toEqual(["delete", "cancel", "save"]);
		});

		it("hides Delete in create mode", () => {
			render(
				<NowForm
					schema={simpleSchema}
					mode="create"
					actions={{ delete: { onDelete: vi.fn() } }}
				/>,
			);
			expect(
				screen.queryByRole("button", { name: "Delete" }),
			).not.toBeInTheDocument();
		});

		it("renders a fully custom action set via the actions prop", async () => {
			const onClick = vi.fn();
			render(
				<NowForm
					schema={simpleSchema}
					actions={{ custom: [{ name: "ping", label: "Ping", onClick }] }}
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
			render(
				<NowForm schema={simpleSchema} actions={{ cancel: { onCancel } }} />,
			);
			fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
			await waitFor(() =>
				expect(screen.getByText("cancel failed")).toBeInTheDocument(),
			);
		});

		it("replaces the last failure rather than stacking a second copy", async () => {
			const onClick = vi.fn(() => {
				throw new Error("ping failed");
			});
			const { container } = render(
				<NowForm
					schema={simpleSchema}
					actions={{ custom: [{ name: "ping", label: "Ping", onClick }] }}
				/>,
			);
			const ping = screen.getByRole("button", { name: "Ping" });

			await act(async () => {
				fireEvent.click(ping);
			});
			await waitFor(() =>
				expect(screen.getByText("ping failed")).toBeInTheDocument(),
			);

			await act(async () => {
				fireEvent.click(ping);
			});
			await waitFor(() => expect(onClick).toHaveBeenCalledTimes(2));
			expect(container.querySelectorAll(".ds-notification")).toHaveLength(1);
		});

		it("lets a custom action report its own success via ctx.addMessages", async () => {
			const onClick = vi.fn((ctx: { addMessages: (m: unknown[]) => void }) => {
				ctx.addMessages([{ level: "neutral", text: "Assigned to you." }]);
			});
			render(
				<NowForm
					schema={simpleSchema}
					actions={{ custom: [{ name: "assign", label: "Assign", onClick }] }}
				/>,
			);
			await act(async () => {
				fireEvent.click(screen.getByRole("button", { name: "Assign" }));
			});
			expect(screen.getByText("Assigned to you.")).toBeInTheDocument();
		});

		it("clears a custom action's own message before the next run", async () => {
			let call = 0;
			const onClick = vi.fn((ctx: { addMessages: (m: unknown[]) => void }) => {
				call += 1;
				ctx.addMessages([{ level: "neutral", text: `Run ${call}` }]);
			});
			const { container } = render(
				<NowForm
					schema={simpleSchema}
					actions={{ custom: [{ name: "assign", label: "Assign", onClick }] }}
				/>,
			);
			const button = screen.getByRole("button", { name: "Assign" });
			await act(async () => {
				fireEvent.click(button);
			});
			await waitFor(() =>
				expect(screen.getByText("Run 1")).toBeInTheDocument(),
			);
			await act(async () => {
				fireEvent.click(button);
			});
			await waitFor(() =>
				expect(screen.getByText("Run 2")).toBeInTheDocument(),
			);
			expect(screen.queryByText("Run 1")).not.toBeInTheDocument();
			expect(container.querySelectorAll(".ds-notification")).toHaveLength(1);
		});

		it("shows both a custom addMessages call and the automatic failure banner if the action still throws", async () => {
			const onClick = vi.fn((ctx: { addMessages: (m: unknown[]) => void }) => {
				ctx.addMessages([
					{ level: "caution", text: "Some tasks could not be reassigned." },
				]);
				throw new Error("Assign failed");
			});
			render(
				<NowForm
					schema={simpleSchema}
					actions={{ custom: [{ name: "assign", label: "Assign", onClick }] }}
				/>,
			);
			await act(async () => {
				fireEvent.click(screen.getByRole("button", { name: "Assign" }));
			});
			expect(
				screen.getByText("Some tasks could not be reassigned."),
			).toBeInTheDocument();
			expect(screen.getByText("Assign failed")).toBeInTheDocument();
		});
	});

	describe("selective mode — schema.properties and schema.required branches", () => {
		it("uses {} when schema.properties is undefined in selective mode", () => {
			// Covers `schema.properties ?? {}` right-side branch (line 277).
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			render(
				<NowForm schema={{ type: "object" }} selective>
					<NowField name="missing" />
				</NowForm>,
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
				<NowForm schema={schema} selective>
					<NowField name="name" />
					<NowField name="email" />
				</NowForm>,
			);
			expect(screen.getByTestId("field-name")).toBeInTheDocument();
			expect(screen.getByTestId("field-email")).toBeInTheDocument();
		});
	});

	describe("selective mode — missing field warning", () => {
		it("warns and skips a NowField that has no matching schema property", () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			render(
				<NowForm schema={simpleSchema} selective>
					<NowField name="nonexistent" />
				</NowForm>,
			);
			expect(warn).toHaveBeenCalledWith(expect.stringContaining("nonexistent"));
			warn.mockRestore();
		});
	});

	describe("selective mode", () => {
		it("only renders fields listed in NowField children", () => {
			render(
				<NowForm schema={simpleSchema} selective>
					<NowField name="name" />
				</NowForm>,
			);
			expect(screen.getByTestId("field-name")).toBeInTheDocument();
			expect(screen.queryByTestId("field-email")).toBeNull();
		});

		it("renders fields in the order they appear in children", () => {
			render(
				<NowForm schema={simpleSchema} selective>
					<NowField name="email" />
					<NowField name="name" />
				</NowForm>,
			);
			const inputs = screen.getAllByRole("textbox");
			expect(inputs[0]).toHaveAttribute("name", "email");
			expect(inputs[1]).toHaveAttribute("name", "name");
		});

		// Each dist entry bundles its own NowField; a fresh module instance
		// stands in for the copy a consumer imports from the NowField entry.
		it("accepts a NowField from another module instance", async () => {
			vi.resetModules();
			const { NowField: OtherNowField } = await import("./NowField");
			expect(OtherNowField).not.toBe(NowField);
			render(
				<NowForm schema={simpleSchema} selective>
					<OtherNowField name="email" />
				</NowForm>,
			);
			expect(screen.getByTestId("field-email")).toBeInTheDocument();
			expect(screen.queryByTestId("field-name")).toBeNull();
		});

		it("warns when it has no NowField children", () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			render(<NowForm schema={simpleSchema} selective />);
			expect(warn).toHaveBeenCalledWith(
				expect.stringContaining("no <NowField> children"),
			);
			warn.mockRestore();
		});
	});

	describe("NowField render override", () => {
		it("calls the render prop with the widget context when provided", () => {
			const renderFn = vi
				.fn()
				.mockReturnValue(<div data-testid="custom-name" />);
			render(
				<NowForm schema={simpleSchema} selective>
					<NowField name="name" render={renderFn} />
				</NowForm>,
			);
			expect(renderFn).toHaveBeenCalledWith(
				expect.objectContaining({ name: "name" }),
			);
			expect(screen.getByTestId("custom-name")).toBeInTheDocument();
		});
	});

	describe("NowField prop overrides", () => {
		it("applies label override via ui:title", () => {
			render(
				<NowForm schema={simpleSchema} selective>
					<NowField name="name" label="Full Name" />
				</NowForm>,
			);
			expect(vi.mocked(resolveWidget)).toHaveBeenCalledWith(
				expect.any(Object),
				expect.objectContaining({ "ui:title": "Full Name" }),
			);
		});

		it("applies readOnly override via ui:readonly", () => {
			render(
				<NowForm schema={simpleSchema} selective>
					<NowField name="name" readOnly />
				</NowForm>,
			);
			expect(vi.mocked(resolveWidget)).toHaveBeenCalledWith(
				expect.any(Object),
				expect.objectContaining({ "ui:readonly": true }),
			);
		});

		it("applies rows override into ui:options.rows", () => {
			render(
				<NowForm schema={simpleSchema} selective>
					<NowField name="name" rows={8} />
				</NowForm>,
			);
			expect(vi.mocked(resolveWidget)).toHaveBeenCalledWith(
				expect.any(Object),
				expect.objectContaining({
					"ui:options": expect.objectContaining({ rows: 8 }),
				}),
			);
		});

		it("merges uiOptions nested ui:options with the schema ui:options", () => {
			render(
				<NowForm schema={simpleSchema} selective>
					<NowField
						name="name"
						uiOptions={{ "ui:options": { custom: true } }}
					/>
				</NowForm>,
			);
			expect(vi.mocked(resolveWidget)).toHaveBeenCalledWith(
				expect.any(Object),
				expect.objectContaining({
					"ui:options": expect.objectContaining({ custom: true }),
				}),
			);
		});

		it("applies disabled override via ui:disabled", () => {
			render(
				<NowForm schema={simpleSchema} selective>
					<NowField name="name" disabled />
				</NowForm>,
			);
			expect(vi.mocked(resolveWidget)).toHaveBeenCalledWith(
				expect.any(Object),
				expect.objectContaining({ "ui:disabled": true }),
			);
		});

		it("applies description override via ui:description", () => {
			render(
				<NowForm schema={simpleSchema} selective>
					<NowField name="name" description="Help text" />
				</NowForm>,
			);
			expect(vi.mocked(resolveWidget)).toHaveBeenCalledWith(
				expect.any(Object),
				expect.objectContaining({ "ui:description": "Help text" }),
			);
		});

		it("applies placeholder override via ui:placeholder", () => {
			render(
				<NowForm schema={simpleSchema} selective>
					<NowField name="name" placeholder="Enter name" />
				</NowForm>,
			);
			expect(vi.mocked(resolveWidget)).toHaveBeenCalledWith(
				expect.any(Object),
				expect.objectContaining({ "ui:placeholder": "Enter name" }),
			);
		});

		it("merges base ui:options from ui.fields with NowField rows override", () => {
			const ui = { fields: { name: { "ui:options": { maxLength: 100 } } } };
			render(
				<NowForm schema={simpleSchema} ui={ui} selective>
					<NowField name="name" rows={4} />
				</NowForm>,
			);
			expect(vi.mocked(resolveWidget)).toHaveBeenCalledWith(
				expect.any(Object),
				expect.objectContaining({
					"ui:options": expect.objectContaining({ maxLength: 100, rows: 4 }),
				}),
			);
		});

		it("applies widget override via ui:widget", () => {
			render(
				<NowForm schema={simpleSchema} selective>
					<NowField name="name" widget="textarea" />
				</NowForm>,
			);
			expect(vi.mocked(resolveWidget)).toHaveBeenCalledWith(
				expect.any(Object),
				expect.objectContaining({ "ui:widget": "textarea" }),
			);
		});
	});

	describe('form-level mode="readonly"', () => {
		it('defaults every field to ui:readonly when mode is "readonly"', () => {
			render(<NowForm schema={simpleSchema} mode="readonly" />);
			for (const call of vi.mocked(resolveWidget).mock.calls) {
				expect(call[1]).toEqual(
					expect.objectContaining({ "ui:readonly": true }),
				);
			}
		});

		it("lets a per-field ui:readonly:false override the form-level default", () => {
			render(
				<NowForm
					schema={simpleSchema}
					ui={{ fields: { name: { "ui:readonly": false } } }}
					mode="readonly"
				/>,
			);
			// resolveWidget is called as (schema, ui); find the "name" field by
			// its schema title. It keeps its explicit false — not forced read-only.
			const nameCall = vi
				.mocked(resolveWidget)
				.mock.calls.find((c) => (c[0] as { title?: string })?.title === "Name");
			expect(nameCall?.[1]).toEqual(
				expect.objectContaining({ "ui:readonly": false }),
			);
		});

		it("hides Save and Delete even with onSubmit/onDelete wired, but keeps Cancel", () => {
			render(
				<NowForm
					schema={simpleSchema}
					data={{ name: "Alice", email: "alice@example.com" }}
					mode="readonly"
					actions={{
						submit: { onSubmit: vi.fn() },
						delete: { onDelete: vi.fn() },
						cancel: { onCancel: vi.fn() },
					}}
				/>,
			);
			expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
			expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
			expect(
				screen.getByRole("button", { name: "Cancel" }),
			).toBeInTheDocument();
		});

		it("hides Save and Delete in readonly mode even when hideAction is explicitly forced false", () => {
			render(
				<NowForm
					schema={simpleSchema}
					data={{ name: "Alice", email: "alice@example.com" }}
					mode="readonly"
					actions={{
						submit: { onSubmit: vi.fn(), hideAction: false },
						delete: { onDelete: vi.fn(), hideAction: false },
					}}
				/>,
			);
			expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
			expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
		});
	});

	describe('form-level mode="display"', () => {
		it('renders every field as plain read-only text when mode is "display"', () => {
			const { container } = render(
				<NowForm
					schema={simpleSchema}
					data={{ name: "Alice", email: "alice@example.com" }}
					mode="display"
				/>,
			);
			// No interactive widgets are dispatched…
			expect(vi.mocked(resolveWidget)).not.toHaveBeenCalled();
			// …each field shows its value as a read-only value instead.
			const values = container.querySelectorAll(".ds-form__readonly-value");
			expect(values).toHaveLength(2);
			expect((values[0] as HTMLInputElement).value).toBe("Alice");
			expect((values[1] as HTMLInputElement).value).toBe("alice@example.com");
		});

		it("renders an em dash for an empty field in display mode", () => {
			const { container } = render(
				<NowForm
					schema={simpleSchema}
					data={{ name: "", email: "" }}
					mode="display"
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

		it("renders no footer actions in display mode even with onSubmit/onDelete wired", () => {
			render(
				<NowForm
					schema={simpleSchema}
					data={{ name: "Alice", email: "alice@example.com" }}
					mode="display"
					actions={{
						submit: { onSubmit: vi.fn() },
						delete: { onDelete: vi.fn() },
					}}
				/>,
			);
			expect(screen.queryByRole("button")).toBeNull();
		});
	});

	describe("submit without a handler", () => {
		it("does nothing when the form is submitted but no onSubmit handler is configured", () => {
			const { container } = render(<NowForm schema={simpleSchema} />);
			// fireEvent.submit bypasses the missing button; handleSubmit should return early
			fireEvent.submit(container.querySelector("form") as HTMLFormElement);
			expect(screen.queryByRole("button", { name: /save/i })).toBeNull();
		});
	});

	describe("NowField — extractOverrides edge cases", () => {
		it("ignores plain string children (non-elements) passed alongside NowField", () => {
			render(
				<NowForm schema={simpleSchema} selective>
					{"just a string"}
					<NowField name="name" />
				</NowForm>,
			);
			expect(screen.getByTestId("field-name")).toBeInTheDocument();
		});

		it("ignores non-NowField React elements passed alongside NowField", () => {
			render(
				<NowForm schema={simpleSchema} selective>
					<div />
					<NowField name="name" />
				</NowForm>,
			);
			expect(screen.getByTestId("field-name")).toBeInTheDocument();
		});

		it("warns and ignores a NowField with no name prop", () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			render(
				<NowForm schema={simpleSchema} selective>
					{React.createElement(NowField as React.ComponentType<any>, {})}
				</NowForm>,
			);
			expect(warn).toHaveBeenCalledWith(expect.stringContaining('"name" prop'));
			warn.mockRestore();
		});

		it("warns and ignores the second of two NowField elements with the same name", () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			render(
				<NowForm schema={simpleSchema} selective>
					<NowField name="name" />
					<NowField name="name" />
				</NowForm>,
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
				<NowForm schema={schemaWithLayout} ui={ui} />,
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
			render(<NowForm schema={schemaWithLayout} ui={ui} />);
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
							rows: [[{ fields: ["name", "nonexistent"] }]],
						},
					],
				},
			};
			render(<NowForm schema={simpleSchema} ui={ui} />);
			expect(warn).toHaveBeenCalledWith(expect.stringContaining("nonexistent"));
			warn.mockRestore();
		});

		it("skips a section when the schema has no properties object", () => {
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
			const { container } = render(
				<NowForm schema={{ type: "object" }} ui={ui} />,
			);
			expect(container.querySelector(".ds-form__section")).toBeNull();
		});

		it("renders no fields when no section has a field in the schema", () => {
			const ui = {
				layout: {
					sections: [
						{
							sysId: "s1",
							caption: "",
							captionDisplay: "",
							rows: [[{ fields: ["nonexistent"] }]],
						},
					],
				},
			};
			const { container } = render(<NowForm schema={simpleSchema} ui={ui} />);
			expect(container.querySelector("[data-field]")).toBeNull();
		});

		it("skips a tab whose section has no field in the schema", () => {
			const ui = {
				layout: {
					sections: [
						{
							sysId: "entitlements",
							caption: "entitlements",
							captionDisplay: "Entitlements",
							rows: [],
						},
						{
							sysId: "activities",
							caption: "activities",
							captionDisplay: "Activities",
							rows: [[{ fields: ["activity.xml"] }]],
						},
						{
							sysId: "general",
							caption: "general",
							captionDisplay: "General",
							rows: [[{ fields: ["name"] }]],
						},
						{
							sysId: "contact",
							caption: "contact",
							captionDisplay: "Contact",
							rows: [[{ fields: ["email"] }]],
						},
					],
				},
			};
			render(<NowForm schema={simpleSchema} ui={ui} />);
			expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
				"General",
				"Contact",
			]);
			expect(screen.getByRole("tab", { name: "General" })).toHaveAttribute(
				"aria-selected",
				"true",
			);
		});

		it("opens the first tab when the selected tab's section loses its fields", () => {
			const ui = {
				layout: {
					sections: [
						{
							sysId: "general",
							caption: "general",
							captionDisplay: "General",
							rows: [[{ fields: ["name"] }]],
						},
						{
							sysId: "contact",
							caption: "contact",
							captionDisplay: "Contact",
							rows: [[{ fields: ["email"] }]],
						},
						{
							sysId: "notes",
							caption: "notes",
							captionDisplay: "Notes",
							rows: [[{ fields: ["notes"] }]],
						},
					],
				},
			};
			const schema = {
				type: "object" as const,
				properties: {
					...simpleSchema.properties,
					notes: { type: "string" as const, title: "Notes" },
				},
			};
			const { rerender } = render(<NowForm schema={schema} ui={ui} />);
			fireEvent.mouseDown(screen.getByRole("tab", { name: "Contact" }));
			expect(screen.getByRole("tab", { name: "Contact" })).toHaveAttribute(
				"aria-selected",
				"true",
			);
			const { email: _email, ...withoutEmail } = schema.properties;
			rerender(
				<NowForm schema={{ ...schema, properties: withoutEmail }} ui={ui} />,
			);
			expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
				"General",
				"Notes",
			]);
			expect(screen.getByRole("tab", { name: "General" })).toHaveAttribute(
				"aria-selected",
				"true",
			);
			expect(screen.getByTestId("field-name")).toBeInTheDocument();
		});

		it("keeps the selected tab when another tab's section loses its fields", () => {
			const ui = {
				layout: {
					sections: [
						{
							sysId: "general",
							caption: "general",
							captionDisplay: "General",
							rows: [[{ fields: ["name"] }]],
						},
						{
							sysId: "contact",
							caption: "contact",
							captionDisplay: "Contact",
							rows: [[{ fields: ["email"] }]],
						},
						{
							sysId: "notes",
							caption: "notes",
							captionDisplay: "Notes",
							rows: [[{ fields: ["notes"] }]],
						},
					],
				},
			};
			const schema = {
				type: "object" as const,
				properties: {
					...simpleSchema.properties,
					notes: { type: "string" as const, title: "Notes" },
				},
			};
			const { rerender } = render(<NowForm schema={schema} ui={ui} />);
			fireEvent.mouseDown(screen.getByRole("tab", { name: "Notes" }));
			const { email: _email, ...withoutEmail } = schema.properties;
			rerender(
				<NowForm schema={{ ...schema, properties: withoutEmail }} ui={ui} />,
			);
			expect(screen.getByRole("tab", { name: "Notes" })).toHaveAttribute(
				"aria-selected",
				"true",
			);
		});

		it("skips a section whose only property is a false subschema", () => {
			const ui = {
				layout: {
					sections: [
						{
							sysId: "blocked",
							caption: "blocked",
							captionDisplay: "Blocked",
							rows: [[{ fields: ["blocked"] }]],
						},
						{
							sysId: "general",
							caption: "general",
							captionDisplay: "General",
							rows: [[{ fields: ["name"] }]],
						},
						{
							sysId: "contact",
							caption: "contact",
							captionDisplay: "Contact",
							rows: [[{ fields: ["email"] }]],
						},
					],
				},
			};
			const schema = {
				type: "object" as const,
				properties: { ...simpleSchema.properties, blocked: false },
			};
			render(<NowForm schema={schema} ui={ui} />);
			expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
				"General",
				"Contact",
			]);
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
			render(<NowForm schema={schemaWithRequired} ui={ui} />);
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
			const { container } = render(<NowForm schema={simpleSchema} ui={ui} />);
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
			const { container } = render(<NowForm schema={simpleSchema} ui={ui} />);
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
			render(<NowForm schema={simpleSchema} ui={ui} />);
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
				<NowForm schema={schemaWithLayout} ui={ui} />,
			);
			expect(container.querySelector("legend")).toHaveTextContent("Details");
		});
	});

	describe("dirty check", () => {
		it("reports not dirty until a field is edited, then reports the changed field", () => {
			render(
				<NowFormProvider>
					<DirtyProbe />
					<NowForm
						schema={simpleSchema}
						defaultData={{ name: "", email: "" }}
					/>
				</NowFormProvider>,
			);
			expect(screen.getByTestId("dirty-probe")).toHaveTextContent("false:");
			fireEvent.change(screen.getByTestId("field-name"), {
				target: { value: "Alice" },
			});
			expect(screen.getByTestId("dirty-probe")).toHaveTextContent("true:name");
		});

		it("clears once the edit is undone back to the baseline value", () => {
			render(
				<NowFormProvider>
					<DirtyProbe />
					<NowForm
						schema={simpleSchema}
						defaultData={{ name: "Alice", email: "" }}
					/>
				</NowFormProvider>,
			);
			fireEvent.change(screen.getByTestId("field-name"), {
				target: { value: "Bob" },
			});
			expect(screen.getByTestId("dirty-probe")).toHaveTextContent("true:");
			fireEvent.change(screen.getByTestId("field-name"), {
				target: { value: "Alice" },
			});
			expect(screen.getByTestId("dirty-probe")).toHaveTextContent("false:");
		});

		it("resets to clean after a successful submit", async () => {
			const onSubmit = vi.fn().mockResolvedValue(undefined);
			render(
				<NowFormProvider>
					<DirtyProbe />
					<NowForm
						schema={simpleSchema}
						defaultData={{ name: "", email: "" }}
						actions={{ submit: { onSubmit } }}
					/>
				</NowFormProvider>,
			);
			fireEvent.change(screen.getByTestId("field-name"), {
				target: { value: "Alice" },
			});
			expect(screen.getByTestId("dirty-probe")).toHaveTextContent("true:");
			fireEvent.click(screen.getByRole("button", { name: "Save" }));
			await waitFor(() =>
				expect(screen.getByTestId("dirty-probe")).toHaveTextContent("false:"),
			);
			// The just-saved value is the new baseline — editing back toward the
			// old value is dirty again, not "still clean".
			fireEvent.change(screen.getByTestId("field-name"), {
				target: { value: "" },
			});
			expect(screen.getByTestId("dirty-probe")).toHaveTextContent("true:name");
		});

		it("stays dirty when submit fails", async () => {
			const onSubmit = vi.fn().mockRejectedValue(new Error("boom"));
			render(
				<NowFormProvider>
					<DirtyProbe />
					<NowForm
						schema={simpleSchema}
						defaultData={{ name: "", email: "" }}
						actions={{ submit: { onSubmit } }}
					/>
				</NowFormProvider>,
			);
			fireEvent.change(screen.getByTestId("field-name"), {
				target: { value: "Alice" },
			});
			fireEvent.click(screen.getByRole("button", { name: "Save" }));
			await waitFor(() => expect(screen.getByText("boom")).toBeInTheDocument());
			expect(screen.getByTestId("dirty-probe")).toHaveTextContent("true:");
		});
	});
});

/* ─── table mode ─── */

describe("NowForm — table mode", () => {
	it("shows a skeleton and a Loading status while form is null", () => {
		vi.mocked(useGlideForm).mockReturnValue({
			form: null,
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		const { container } = render(<NowForm table="incident" sysId="abc123" />);
		const status = screen.getByRole("status");
		expect(status).toHaveTextContent("Loading…");
		expect(status.closest("[aria-busy]")).toBeNull();
		expect(container.querySelector(".ds-form")).toHaveAttribute(
			"aria-busy",
			"true",
		);
		expect(container.querySelectorAll(".ds-skeleton")).toHaveLength(12);
		expect(container.querySelector("form")).toBeNull();
	});

	it("shows an error message when useGlideForm returns an error", () => {
		vi.mocked(useGlideForm).mockReturnValue({
			form: null,
			loading: false,
			error: "Not found",
			reload: vi.fn().mockResolvedValue(undefined),
		});
		render(<NowForm table="incident" sysId="abc123" />);
		expect(screen.getByRole("alert")).toHaveTextContent(/Not found/);
	});

	describe("a sys_id with no readable record", () => {
		const meta = makeFormResult().meta;

		it.each([
			["doesn't exist", { isValid: false, canRead: false }],
			["can't be read", { canRead: false }],
		])("shows an error instead of the form when the record %s", (_, flags) => {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult({ meta: { ...meta, ...flags } }),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			render(<NowForm table="incident" sysId="abc123" />);
			expect(screen.getByRole("alert")).toHaveTextContent("Record not found");
			expect(screen.queryByTestId("field-name")).toBeNull();
			expect(screen.queryByRole("button")).toBeNull();
		});

		it("renders no actions in a header <NowFormActions>", () => {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult({ meta: { ...meta, isValid: false } }),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			render(
				<NowFormProvider>
					<header data-testid="header">
						<NowFormActions />
					</header>
					<NowForm table="incident" sysId="abc123" />
				</NowFormProvider>,
			);
			expect(screen.getByTestId("header")).toBeEmptyDOMElement();
		});

		it("still renders the create form when the layout is flagged invalid", () => {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult({
					meta: { ...meta, sysId: "-1", isValid: false, canRead: false },
				}),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			render(<NowForm table="incident" />);
			expect(screen.queryByRole("alert")).toBeNull();
			expect(
				screen.getByRole("button", { name: "Create" }),
			).toBeInTheDocument();
		});
	});

	it("renders the form once the form data arrives", () => {
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "Loaded Name", email: "" } }),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		render(<NowForm table="incident" sysId="abc123" />);
		expect(screen.getByTestId("field-name")).toHaveValue("Loaded Name");
	});

	it("calls useGlideForm with the given table and sysId", () => {
		render(<NowForm table="incident" sysId="abc123" />);
		expect(vi.mocked(useGlideForm)).toHaveBeenCalledWith(
			"incident",
			"abc123",
			undefined,
		);
	});

	it("passes the view option to useGlideForm when the view prop is set", () => {
		render(<NowForm table="incident" sysId="abc123" view="mobile" />);
		expect(vi.mocked(useGlideForm)).toHaveBeenCalledWith("incident", "abc123", {
			view: "mobile",
		});
	});

	it("renders a Save button in table mode (default save is wired)", () => {
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		render(<NowForm table="incident" sysId="abc123" />);
		expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
	});

	it("updates internal data when a field changes in table mode", () => {
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "", email: "" } }),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		render(<NowForm table="incident" sysId="abc123" />);
		fireEvent.change(screen.getByTestId("field-name"), {
			target: { value: "Alice" },
		});
		expect(screen.getByTestId("field-name")).toHaveValue("Alice");
	});

	it("calls submit then reload when the table-mode form is saved", async () => {
		const submit = vi.fn().mockResolvedValue(submitResult());
		const reload = vi.fn().mockResolvedValue(undefined);
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "", email: "" } }),
			loading: false,
			error: null,
			reload,
		});
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit,
			status: "idle",
			error: null,
		});
		const { container } = render(<NowForm table="incident" sysId="abc123" />);
		fireEvent.change(screen.getByTestId("field-name"), {
			target: { value: "Alice" },
		});
		fireEvent.submit(required(container, "form") as HTMLFormElement);
		await waitFor(() => {
			expect(submit).toHaveBeenCalledWith({ name: "Alice" });
			expect(reload).toHaveBeenCalled();
		});
	});

	it("tells the server the submitted date-times are in the user's zone", () => {
		render(<NowForm table="incident" sysId="abc123" />);
		expect(vi.mocked(useGlideSubmit)).toHaveBeenCalledWith(
			"incident",
			"abc123",
			expect.objectContaining({ inputDisplayValue: true }),
		);
	});

	it("writes date-times with seconds and times of day padded to seconds", async () => {
		const submit = vi.fn().mockResolvedValue(submitResult());
		vi.mocked(useGlideForm).mockReturnValue({
			loading: false,
			form: makeFormResult({
				schema: {
					type: "object",
					properties: {
						name: { type: "string", title: "Name" },
						opened_at: { type: "string", format: "date-time" },
						start_time1: { type: "string", format: "time" },
						note: { type: "string", title: "Note" },
					},
				},
				data: { name: "", opened_at: "", start_time1: "", note: "" },
			}),
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit,
			status: "idle",
			error: null,
		});
		const { container } = render(<NowForm table="incident" sysId="abc123" />);
		for (const [name, value] of [
			["opened_at", "2025-10-20T09:00"],
			["start_time1", "01:30"],
			["note", "2025-10-20T09:00"],
		]) {
			fireEvent.change(screen.getByTestId(`field-${name}`), {
				target: { value },
			});
		}
		fireEvent.submit(required(container, "form") as HTMLFormElement);
		await waitFor(() =>
			expect(submit).toHaveBeenCalledWith({
				opened_at: "2025-10-20 09:00:00",
				start_time1: "01:30:00",
				// Not a date-time field: left as typed.
				note: "2025-10-20T09:00",
			}),
		);
	});

	it("writes a new record's date-times with seconds, as display values", async () => {
		const submit = vi.fn().mockResolvedValue(submitResult({ sysId: "new1" }));
		const onCreated = vi.fn();
		vi.mocked(useGlideForm).mockReturnValue({
			loading: false,
			form: makeFormResult({
				schema: {
					type: "object",
					properties: {
						opened_at: { type: "string", format: "date-time" },
						start_time1: { type: "string", format: "time" },
					},
				},
				data: { opened_at: "2025-10-20T09:00", start_time1: "01:30" },
				meta: { ...makeFormResult().meta, sysId: "-1" },
			}),
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit,
			status: "idle",
			error: null,
		});
		const { container } = render(
			<NowForm table="incident" onCreated={onCreated} />,
		);
		expect(vi.mocked(useGlideSubmit)).toHaveBeenCalledWith(
			"incident",
			"-1",
			expect.objectContaining({ inputDisplayValue: true }),
		);
		fireEvent.submit(required(container, "form") as HTMLFormElement);
		await waitFor(() => expect(onCreated).toHaveBeenCalledWith("new1"));
		expect(submit).toHaveBeenCalledWith({
			opened_at: "2025-10-20 09:00:00",
			start_time1: "01:30:00",
		});
	});

	const unsavedSchema: LoadGlideFormResult["schema"] = {
		type: "object",
		properties: {
			name: { type: "string", title: "Name" },
			watchers: {
				type: "string",
				readOnly: true,
				"x-snc-internal-type": "glide_list",
			},
			secret: { type: "string", "x-snc-internal-type": "password2" },
		} as Record<string, object>,
	};

	it("leaves out fields without a widget and an untouched password2 field on insert", async () => {
		const submit = vi.fn().mockResolvedValue(submitResult());
		vi.mocked(useGlideForm).mockReturnValue({
			loading: false,
			form: makeFormResult({
				schema: unsavedSchema,
				data: { name: "Lab", watchers: "6816f79c,3d826bf0" },
				displayValues: { secret: "**********" },
			}),
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit,
			status: "idle",
			error: null,
		});
		const { container } = render(<NowForm table="incident" />);
		fireEvent.submit(required(container, "form") as HTMLFormElement);
		await waitFor(() => expect(submit).toHaveBeenCalledWith({ name: "Lab" }));
	});

	it("doesn't report a saved password2 value as discarded", () => {
		vi.mocked(useGlideForm).mockReturnValue({
			loading: false,
			form: makeFormResult({ schema: unsavedSchema }),
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		render(<NowForm table="incident" sysId="abc123" />);
		expect(vi.mocked(useGlideSubmit)).toHaveBeenCalledWith(
			"incident",
			"abc123",
			expect.objectContaining({ ignoreFields: ["secret"] }),
		);
	});

	it("runs onSubmit then the Glide save when onSubmit does not call preventDefault", async () => {
		const submit = vi.fn().mockResolvedValue(submitResult());
		const reload = vi.fn().mockResolvedValue(undefined);
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			loading: false,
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
			<NowForm
				table="incident"
				sysId="abc123"
				actions={{ submit: { onSubmit } }}
			/>,
		);
		fireEvent.submit(container.querySelector("form") as HTMLFormElement);
		await waitFor(() => {
			expect(onSubmit).toHaveBeenCalled();
			expect(submit).toHaveBeenCalled();
		});
	});

	it("skips the Glide save when onSubmit calls preventDefault", async () => {
		const submit = vi.fn().mockResolvedValue(submitResult());
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			loading: false,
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
			<NowForm
				table="incident"
				sysId="abc123"
				actions={{ submit: { onSubmit } }}
			/>,
		);
		fireEvent.submit(container.querySelector("form") as HTMLFormElement);
		await waitFor(() => expect(onSubmit).toHaveBeenCalled());
		expect(submit).not.toHaveBeenCalled();
	});

	it("preventDefault() blocks the submit: no onSuccess or onError", async () => {
		const submit = vi.fn().mockResolvedValue(submitResult());
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			loading: false,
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
		const onSuccess = vi.fn();
		const onError = vi.fn();
		const { container } = render(
			<NowForm
				table="incident"
				sysId="abc123"
				actions={{ submit: { onSubmit }, onSuccess, onError }}
			/>,
		);
		fireEvent.submit(container.querySelector("form") as HTMLFormElement);
		await waitFor(() => expect(onSubmit).toHaveBeenCalled());
		// Let the rest of handleSubmit settle before asserting what didn't run.
		await act(async () => {});
		expect(submit).not.toHaveBeenCalled();
		expect(onSuccess).not.toHaveBeenCalled();
		expect(onError).not.toHaveBeenCalled();
	});

	it("preventDefault() keeps the form dirty", async () => {
		const onSubmit = vi.fn(
			({ preventDefault }: { preventDefault: () => void }) => {
				preventDefault();
			},
		);
		render(
			<NowFormProvider>
				<DirtyProbe />
				<NowForm
					schema={simpleSchema}
					defaultData={{ name: "", email: "" }}
					actions={{ submit: { onSubmit } }}
				/>
			</NowFormProvider>,
		);
		fireEvent.change(screen.getByTestId("field-name"), {
			target: { value: "Alice" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Save" }));
		await waitFor(() => expect(onSubmit).toHaveBeenCalled());
		await act(async () => {});
		expect(screen.getByTestId("dirty-probe")).toHaveTextContent("true:name");
	});

	/* ─── business rules ─── */

	/**
	 * A rule that aborts the write used to reach the user as
	 * "Request failed with status code 403" — the reported bug.
	 */
	it("shows the friendly reason when a business rule blocks the save", async () => {
		const submit = vi.fn().mockRejectedValue(
			new GlideWriteFailure({
				kind: "business-rule-abort",
				message: "This change was blocked by a rule on the server.",
				detail:
					"Operation against file 'incident' was aborted by Business Rule 'Block save^abc123'. Business Rule Stack:Block save",
				businessRule: "Block save",
				status: 403,
				cause: new Error("Request failed with status code 403"),
			}),
		);
		const reload = vi.fn().mockResolvedValue(undefined);
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "Ada" } }),
			loading: false,
			error: null,
			reload,
		});
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit,
			status: "idle",
			error: null,
		});
		const { container } = render(<NowForm table="incident" sysId="abc123" />);
		fireEvent.submit(container.querySelector("form") as HTMLFormElement);
		await waitFor(() =>
			expect(
				screen.getByText("This change was blocked by a rule on the server."),
			).toBeInTheDocument(),
		);
		// The rule name and sys_id stay out of the UI unless asked for.
		expect(screen.queryByText(/Block save\^abc123/)).not.toBeInTheDocument();
		expect(screen.queryByText(/status code 403/)).not.toBeInTheDocument();
		// A rejected save must not re-read the record — the edits are still the
		// user's to fix.
		expect(reload).not.toHaveBeenCalled();
	});

	it("reveals the server's raw detail when action.showDetail is set", async () => {
		const detail =
			"Operation against file 'incident' was aborted by Business Rule 'Block save^abc123'. Business Rule Stack:Block save";
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit: vi.fn().mockRejectedValue(
				new GlideWriteFailure({
					kind: "business-rule-abort",
					message: "This change was blocked by a rule on the server.",
					detail,
					businessRule: "Block save",
					status: 403,
					cause: new Error("boom"),
				}),
			),
			status: "idle",
			error: null,
		});
		const { container } = render(
			<NowForm
				table="incident"
				sysId="abc123"
				messageOptions={{ action: { showDetail: true } }}
			/>,
		);
		fireEvent.submit(container.querySelector("form") as HTMLFormElement);
		await waitFor(() => expect(screen.getByText(detail)).toBeInTheDocument());
	});

	/**
	 * The silent case: HTTP 200, but a before rule replaced what the user typed.
	 * Nothing else tells them, so the form has to.
	 */
	it("reports the fields a rule rewrote after an otherwise successful save", async () => {
		const submit = vi.fn().mockResolvedValue(
			submitResult({
				status: "partial",
				fieldErrors: { name: ["The server saved a different value."] },
				fieldWriteErrors: [
					{
						field: "name",
						message: "The server saved a different value.",
						value: "SET BY RULE",
						submitted: "Ada",
					},
				],
				serverValues: { name: "SET BY RULE" },
			}),
		);
		const reload = vi.fn().mockResolvedValue(undefined);
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "Ada" } }),
			loading: false,
			error: null,
			reload,
		});
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit,
			status: "idle",
			error: null,
		});
		const { container } = render(<NowForm table="incident" sysId="abc123" />);
		fireEvent.submit(container.querySelector("form") as HTMLFormElement);

		// The per-field reason renders under the field it belongs to.
		await waitFor(() =>
			expect(
				screen.getByText("The server saved a different value."),
			).toBeInTheDocument(),
		);
		// Plus a summary naming the field, using its label.
		expect(
			screen.getByText(/Saved, but the server replaced what you entered for/),
		).toBeInTheDocument();
		// The row WAS written, so the form re-reads to show what is actually
		// stored (correctly typed, via the loader).
		expect(reload).toHaveBeenCalled();
		// A partial save is not a failure — no error banner.
		expect(
			screen.queryByText(/blocked by a rule|couldn't be saved/i),
		).not.toBeInTheDocument();
	});

	it("keeps the replaced-fields warning through a field edit that clears the last field error", async () => {
		const submit = vi.fn().mockResolvedValue(
			submitResult({
				status: "partial",
				fieldErrors: { name: ["The server saved a different value."] },
				fieldWriteErrors: [
					{
						field: "name",
						message: "The server saved a different value.",
						value: "SET BY RULE",
						submitted: "Ada",
					},
				],
				serverValues: { name: "SET BY RULE" },
			}),
		);
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "Ada" } }),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit,
			status: "idle",
			error: null,
		});
		const { container } = render(<NowForm table="incident" sysId="abc123" />);
		submitForm(container);
		await waitFor(() =>
			expect(
				screen.getByText(/Saved, but the server replaced what you entered for/),
			).toBeInTheDocument(),
		);

		// Editing the one field with an error empties fieldErrors, which is what
		// triggers setValue's edit-time clear.
		fireEvent.change(screen.getByTestId("field-name"), {
			target: { value: "Ada again" },
		});
		expect(
			screen.getByText(/Saved, but the server replaced what you entered for/),
		).toBeInTheDocument();
	});

	it("stays quiet when the server kept everything it was sent", async () => {
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "Ada" } }),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit: vi.fn().mockResolvedValue(submitResult()),
			status: "idle",
			error: null,
		});
		const { container } = render(<NowForm table="incident" sysId="abc123" />);
		fireEvent.submit(container.querySelector("form") as HTMLFormElement);
		await waitFor(() => expect(screen.queryByText(/Saving/)).toBeNull());
		expect(
			screen.queryByText(/the server replaced what you entered/),
		).not.toBeInTheDocument();
	});

	// A rule's message arrives on a save it allowed too, so a clean `status`
	// can't be the signal to skip it.
	it("shows a message a rule pushed during a successful save", async () => {
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "Ada" } }),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit: vi.fn().mockResolvedValue(
				submitResult({
					serverMessages: [
						{ level: "neutral", message: "claim queued for review" },
					],
				}),
			),
			status: "idle",
			error: null,
		});
		const { container } = render(<NowForm table="incident" sysId="abc123" />);
		submitForm(container);

		await waitFor(() =>
			expect(screen.getByText("claim queued for review")).toBeInTheDocument(),
		);
		// It narrated a save it allowed — not a failure, and nothing was replaced.
		expect(
			screen.queryByText(/the server replaced what you entered/),
		).not.toBeInTheDocument();
		expect(
			screen.queryByText(/blocked by a rule|couldn't be saved/i),
		).not.toBeInTheDocument();
	});

	// A refused write can now say why: the rule's reason shows alongside our
	// generic banner, not instead of it.
	it("shows a message a rule pushed while blocking the save", async () => {
		const blocked = new GlideWriteFailure({
			kind: "business-rule-abort",
			message: "This change was blocked by a rule on the server.",
			detail:
				"Operation against file 'x_1234_expense_claim' was aborted by Business Rule 'Claim — block save^c5e3'. Business Rule Stack:Claim — block save",
			businessRule: "Claim — block save",
			status: 403,
			serverMessages: [
				{
					level: "neutral",
					message: "demo: this claim is locked and may not be saved",
				},
			],
			cause: new Error("Request failed with status code 403"),
		});
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "Ada" } }),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit: vi.fn().mockRejectedValue(blocked),
			status: "error",
			error: null,
		});
		const { container } = render(<NowForm table="incident" sysId="abc123" />);
		submitForm(container);

		await waitFor(() =>
			expect(
				screen.getByText("demo: this claim is locked and may not be saved"),
			).toBeInTheDocument(),
		);
		// Alongside, not instead of: the banner still reports the failure.
		expect(
			screen.getByText("This change was blocked by a rule on the server."),
		).toBeInTheDocument();
	});

	/**
	 * Server-reported field errors deliberately do NOT go through the validation
	 * engine. `handleSubmit` blocks on `!validation.valid`, so routing them through
	 * it would make a partial save poison every later attempt — the user could
	 * never retry, even after changing something. They live in the same
	 * `fieldErrors` state instead: rendered identically, cleared on edit, and
	 * replaced by a fresh validation pass on the next submit.
	 */
	it("lets the user retry after a partial save instead of blocking on the stale error", async () => {
		const submit = vi
			.fn()
			.mockResolvedValueOnce(
				submitResult({
					status: "partial",
					fieldErrors: { name: ["The server saved a different value."] },
					fieldWriteErrors: [
						{
							field: "name",
							message: "The server saved a different value.",
							value: "SET BY RULE",
							submitted: "Ada",
						},
					],
				}),
			)
			.mockResolvedValueOnce(submitResult());
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "Ada" } }),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit,
			status: "idle",
			error: null,
		});
		const { container } = render(<NowForm table="incident" sysId="abc123" />);
		const form = container.querySelector("form") as HTMLFormElement;

		fireEvent.submit(form);
		await waitFor(() =>
			expect(
				screen.getByText("The server saved a different value."),
			).toBeInTheDocument(),
		);

		// Submitting again must reach the server, not be refused by validation.
		fireEvent.submit(form);
		await waitFor(() => expect(submit).toHaveBeenCalledTimes(2));
		await waitFor(() =>
			expect(
				screen.queryByText("The server saved a different value."),
			).not.toBeInTheDocument(),
		);
	});

	it("clears a server-reported field error when that field is edited", async () => {
		// The other half of why no engine rule is needed: because these live in the
		// same `fieldErrors` state as validation output, `setValue`'s existing
		// clear-on-edit applies to them for free.
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "Ada" } }),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit: vi.fn().mockResolvedValue(
				submitResult({
					status: "partial",
					fieldErrors: { name: ["The server saved a different value."] },
					fieldWriteErrors: [
						{
							field: "name",
							message: "The server saved a different value.",
							value: "SET BY RULE",
							submitted: "Ada",
						},
					],
				}),
			),
			status: "idle",
			error: null,
		});
		const { container } = render(<NowForm table="incident" sysId="abc123" />);
		fireEvent.submit(container.querySelector("form") as HTMLFormElement);
		await waitFor(() =>
			expect(
				screen.getByText("The server saved a different value."),
			).toBeInTheDocument(),
		);

		fireEvent.change(screen.getByTestId("field-name"), {
			target: { value: "Ada Lovelace" },
		});
		await waitFor(() =>
			expect(
				screen.queryByText("The server saved a different value."),
			).not.toBeInTheDocument(),
		);
	});

	it("keeps the record on screen when a rule blocks the delete", async () => {
		const remove = vi.fn().mockRejectedValue(
			new GlideWriteFailure({
				kind: "business-rule-abort",
				message: "This change was blocked by a rule on the server.",
				detail: "aborted by Business Rule 'Block delete^x'",
				businessRule: "Block delete",
				status: 403,
				cause: new Error("boom"),
			}),
		);
		const onSuccess = vi.fn();
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "Ada" } }),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		vi.mocked(useGlideDelete).mockReturnValue({
			remove,
			status: "idle",
			error: null,
		});
		render(<NowForm table="incident" sysId="abc123" actions={{ onSuccess }} />);
		await act(async () => {
			fireEvent.click(screen.getByRole("button", { name: "Delete" }));
		});
		// The built-in Delete confirms first.
		await act(async () => {
			fireEvent.click(
				within(screen.getByRole("alertdialog")).getByRole("button", {
					name: "Delete",
				}),
			);
		});
		await waitFor(() =>
			expect(
				screen.getByText("This change was blocked by a rule on the server."),
			).toBeInTheDocument(),
		);
		// Navigation away must not fire for a delete that did not happen.
		expect(onSuccess).not.toHaveBeenCalled();
		expect(screen.getByTestId("field-name")).toBeInTheDocument();
	});

	it("renders a Delete button by default in table mode (existing record)", () => {
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		render(<NowForm table="incident" sysId="abc123" />);
		expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
	});

	it("suppresses the Delete button when actions.delete.hideAction is true", () => {
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		render(
			<NowForm
				table="incident"
				sysId="abc123"
				actions={{ delete: { hideAction: true } }}
			/>,
		);
		expect(
			screen.queryByRole("button", { name: "Delete" }),
		).not.toBeInTheDocument();
	});

	it('runs the Glide delete then fires onSuccess with operation:"delete" when Delete is clicked', async () => {
		const remove = vi.fn().mockResolvedValue([]);
		const onSuccess = vi.fn();
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		vi.mocked(useGlideDelete).mockReturnValue({
			remove,
			status: "idle",
			error: null,
		});
		render(<NowForm table="incident" sysId="abc123" actions={{ onSuccess }} />);
		fireEvent.click(screen.getByRole("button", { name: "Delete" }));
		const dialog = await screen.findByRole("alertdialog");
		fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));
		await waitFor(() => {
			expect(remove).toHaveBeenCalledOnce();
			expect(onSuccess).toHaveBeenCalledWith(
				expect.objectContaining({ operation: "delete" }),
			);
		});
	});

	it("skips the Glide delete when onDelete calls preventDefault", async () => {
		const remove = vi.fn().mockResolvedValue([]);
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			loading: false,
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
			<NowForm
				table="incident"
				sysId="abc123"
				actions={{ delete: { onDelete } }}
			/>,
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
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		render(<NowForm table="incident" sysId="-1" />);
		expect(
			screen.queryByRole("button", { name: "Delete" }),
		).not.toBeInTheDocument();
	});

	/** Click Delete and confirm the dialog. */
	async function confirmDelete() {
		fireEvent.click(screen.getByRole("button", { name: "Delete" }));
		const dialog = await screen.findByRole("alertdialog");
		await act(async () => {
			fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));
		});
	}

	/** Delete runs as a form action, so its messages take a separate path. */
	describe("delete — what the rules said", () => {
		it("shows a message a rule pushed while blocking the delete", async () => {
			const remove = vi.fn().mockRejectedValue(
				new GlideWriteFailure({
					kind: "business-rule-abort",
					message: "This change was blocked by a rule on the server.",
					detail:
						"Operation against file 'x_1234_expense_claim' was aborted by Business Rule 'Claim — block delete^d541'. Business Rule Stack:Claim — block delete",
					businessRule: "Claim — block delete",
					status: 403,
					serverMessages: [
						{
							level: "neutral",
							message: "demo: an approved claim may not be deleted",
						},
					],
					cause: new Error("Request failed with status code 403"),
				}),
			);
			const onSuccess = vi.fn();
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult(),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			vi.mocked(useGlideDelete).mockReturnValue({
				remove,
				status: "error",
				error: null,
			});
			render(
				<NowForm table="incident" sysId="abc123" actions={{ onSuccess }} />,
			);
			await confirmDelete();

			await waitFor(() =>
				expect(
					screen.getByText("demo: an approved claim may not be deleted"),
				).toBeInTheDocument(),
			);
			// Alongside the generic banner, and the record is still there.
			expect(
				screen.getByText("This change was blocked by a rule on the server."),
			).toBeInTheDocument();
			expect(onSuccess).not.toHaveBeenCalled();
		});

		it("shows a message a rule pushed while allowing the delete", async () => {
			const remove = vi
				.fn()
				.mockResolvedValue([
					{ level: "neutral", message: "Linked tasks were reassigned." },
				]);
			const onSuccess = vi.fn();
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult(),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			vi.mocked(useGlideDelete).mockReturnValue({
				remove,
				status: "idle",
				error: null,
			});
			render(
				<NowForm table="incident" sysId="abc123" actions={{ onSuccess }} />,
			);
			await confirmDelete();

			await waitFor(() =>
				expect(
					screen.getByText("Linked tasks were reassigned."),
				).toBeInTheDocument(),
			);
			expect(onSuccess).toHaveBeenCalledWith(
				expect.objectContaining({ operation: "delete" }),
			);
		});

		it("still shows a rule's success message when onSuccess itself throws", async () => {
			const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
			const remove = vi
				.fn()
				.mockResolvedValue([
					{ level: "neutral", message: "Linked tasks were reassigned." },
				]);
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult(),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			vi.mocked(useGlideDelete).mockReturnValue({
				remove,
				status: "idle",
				error: null,
			});
			render(
				<NowForm
					table="incident"
					sysId="abc123"
					actions={{
						onSuccess: () => {
							throw new Error("boom in onSuccess");
						},
					}}
				/>,
			);
			await confirmDelete();

			await waitFor(() =>
				expect(
					screen.getByText("Linked tasks were reassigned."),
				).toBeInTheDocument(),
			);
			expect(errorSpy).toHaveBeenCalled();
			errorSpy.mockRestore();
		});

		/** A rule may pass markup to `gs.addInfoMessage`; the form renders text. */
		it("strips markup from a rule's message by default", async () => {
			const remove = vi
				.fn()
				.mockResolvedValue([
					{ level: "neutral", message: "<b>Linked</b> tasks reassigned." },
				]);
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult(),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			vi.mocked(useGlideDelete).mockReturnValue({
				remove,
				status: "idle",
				error: null,
			});
			render(<NowForm table="incident" sysId="abc123" />);
			await confirmDelete();

			await waitFor(() =>
				expect(
					screen.getByText("Linked tasks reassigned."),
				).toBeInTheDocument(),
			);
		});

		it("keeps the text verbatim when stripMarkup is off", async () => {
			const remove = vi
				.fn()
				.mockResolvedValue([
					{ level: "neutral", message: "<b>Linked</b> tasks" },
				]);
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult(),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			vi.mocked(useGlideDelete).mockReturnValue({
				remove,
				status: "idle",
				error: null,
			});
			render(
				<NowForm
					table="incident"
					sysId="abc123"
					messageOptions={{ session: { stripMarkup: false } }}
				/>,
			);
			await confirmDelete();

			await waitFor(() =>
				expect(screen.getByText("<b>Linked</b> tasks")).toBeInTheDocument(),
			);
		});

		it("drops a message that strips to nothing", async () => {
			const remove = vi
				.fn()
				.mockResolvedValue([{ level: "neutral", message: "<b></b>" }]);
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult(),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			vi.mocked(useGlideDelete).mockReturnValue({
				remove,
				status: "idle",
				error: null,
			});
			const { container } = render(<NowForm table="incident" sysId="abc123" />);
			await confirmDelete();

			await waitFor(() => expect(remove).toHaveBeenCalledOnce());
			// No empty message element, and so no empty alert.
			expect(container.querySelector(".ds-form__message")).toBeNull();
		});

		/** `executeAction` runs every action, so it must not replace their wording. */
		it("keeps a consumer action's own error message", async () => {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult(),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			const onDelete = vi.fn(() => {
				throw new Error("pick a reason before deleting");
			});
			render(
				<NowForm
					table="incident"
					sysId="abc123"
					actions={{ delete: { onDelete } }}
				/>,
			);
			await confirmDelete();

			await waitFor(() =>
				expect(
					screen.getByText("pick a reason before deleting"),
				).toBeInTheDocument(),
			);
		});

		/** A delete failure is tagged "delete", not "ui-action" — see executeAction. */
		it("keeps a delete failure banner when an unrelated custom action runs afterward", async () => {
			const remove = vi.fn().mockRejectedValue(
				new GlideWriteFailure({
					kind: "business-rule-abort",
					message: "This change was blocked by a rule on the server.",
					status: 403,
					cause: new Error("boom"),
				}),
			);
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult(),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			vi.mocked(useGlideDelete).mockReturnValue({
				remove,
				status: "idle",
				error: null,
			});
			vi.mocked(useGlideActions).mockReturnValue({
				actions: {
					buttons: [
						{
							id: "a1",
							name: "Resolve",
							actionName: "resolve_incident",
							order: 1,
							formStyle: null,
						},
					],
					links: [],
					contextMenu: [],
				},
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			render(<NowForm table="incident" sysId="abc123" />);
			await confirmDelete();
			await waitFor(() =>
				expect(
					screen.getByText("This change was blocked by a rule on the server."),
				).toBeInTheDocument(),
			);

			fireEvent.click(screen.getByRole("button", { name: "Resolve" }));
			await waitFor(() => expect(executeFormAction).toHaveBeenCalled());
			expect(
				screen.getByText("This change was blocked by a rule on the server."),
			).toBeInTheDocument();
		});
	});

	/* ─── server form messages ─── */

	/**
	 * Messages the server attached to the form load — scope conflicts and the
	 * record's `lastErrorMessage`. The loader always returned these; the form
	 * used to drop them. Not business-rule output (the platform can't send BR
	 * messages down this channel — see toFormMessages in core).
	 */
	describe("server form messages", () => {
		// Captured live: reading a scoped app's business rule from a global-scope
		// session. The application name arrives as an anchor.
		const scopeConflict = {
			message:
				'This record is in the <a href="sys_scope.do?sys_id=c714bfa067ac45519b1f8e55a9f461d4">incident-manager-app</a> application.',
			level: "info",
		};

		it("renders a message the server sent with the record, as text", () => {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult({ formMessages: [scopeConflict] }),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			render(<NowForm table="incident" sysId="abc123" />);
			expect(
				screen.getByText(
					"This record is in the incident-manager-app application.",
				),
			).toBeInTheDocument();
			// The markup is reduced, not shown.
			expect(screen.queryByText(/sys_scope\.do/)).not.toBeInTheDocument();
			expect(screen.queryByRole("link")).not.toBeInTheDocument();
		});

		it("renders the record's lastErrorMessage as an error", () => {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult({
					meta: {
						...makeFormResult().meta,
						lastErrorMessage: "Read failed: no access to this record",
					},
				}),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			// Inline, so the block is inside this render's container: what's under
			// test is the level → class mapping, not where the region sits.
			const { container } = render(
				<NowForm
					table="incident"
					sysId="abc123"
					messageOptions={{ load: { display: "top" } }}
				/>,
			);
			const message = screen.getByText("Read failed: no access to this record");
			expect(message).toBeInTheDocument();
			// The level lands on the card, which is what carries the colour.
			expect(message.closest(".ds-notification")).toHaveClass(
				"ds-notification--negative",
			);
			expect(required(container, ".ds-form__messages")).toContainElement(
				message,
			);
		});

		/**
		 * `lastErrorMessage` is a read failure or an ACL denial, which the submit
		 * banner would announce assertively. Leaving the block polite would hold
		 * that until the screen reader reached a gap.
		 */
		it("announces an error-level message assertively, and context politely", () => {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult({
					meta: {
						...makeFormResult().meta,
						lastErrorMessage: "Read failed: no access to this record",
					},
				}),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			// Inline in both renders: two portaled regions would share <body>, and
			// each assertion has to read its own form's block.
			const { container: withError } = render(
				<NowForm
					table="incident"
					sysId="abc123"
					messageOptions={{ load: { display: "top" } }}
				/>,
			);
			expect(required(withError, ".ds-notification")).toHaveAttribute(
				"role",
				"alert",
			);

			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult({ formMessages: [scopeConflict] }),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			const { container: infoOnly } = render(
				<NowForm
					table="incident"
					sysId="abc123"
					messageOptions={{ load: { display: "top" } }}
				/>,
			);
			expect(required(infoOnly, ".ds-notification")).toHaveAttribute(
				"role",
				"status",
			);
		});

		it("renders nothing when the server sent no messages", () => {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult(),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			const { container } = render(<NowForm table="incident" sysId="abc123" />);
			expect(
				container.querySelector(".ds-notification"),
			).not.toBeInTheDocument();
		});

		/**
		 * The distinction from validation output: a validation summary is a verdict
		 * on what the user just typed and clears on the next edit, but a server
		 * message describes the record's server-side state and stands until the
		 * form reloads.
		 */
		it("keeps the server's message when the user edits a field", () => {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult({
					data: { name: "Ada" },
					formMessages: [scopeConflict],
				}),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			render(<NowForm table="incident" sysId="abc123" />);
			fireEvent.change(screen.getByTestId("field-name"), {
				target: { value: "Grace" },
			});
			expect(
				screen.getByText(
					"This record is in the incident-manager-app application.",
				),
			).toBeInTheDocument();
		});
	});

	/**
	 * Where each bucket's messages actually land once the form, the service and
	 * the renderers are wired together. The service and <FormMessages> are unit
	 * tested on their own; these cover the wiring between them.
	 */
	describe("message placement", () => {
		const requiredSchema = {
			type: "object" as const,
			required: ["name"],
			properties: { name: { type: "string" as const, title: "Name" } },
		};

		const blocked = new GlideWriteFailure({
			kind: "business-rule-abort",
			message: "This change was blocked by a rule on the server.",
			detail: "…aborted by Business Rule 'Block save^abc123'",
			businessRule: "Block save",
			status: 403,
			serverMessages: [{ level: "neutral", message: "this claim is locked" }],
			cause: new Error("boom"),
		});

		function rejectingSave() {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult({ data: { name: "Ada" } }),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			vi.mocked(useGlideSubmit).mockReturnValue({
				submit: vi.fn().mockRejectedValue(blocked),
				status: "error",
				error: null,
			});
		}

		/** The stack a message ended up in, by the placement renderer that owns it. */
		function placementOf(text: string): Element | null {
			return screen.getByText(text).closest(".ds-notification-stack");
		}

		it("puts what came back with the record at the top of the form", () => {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult({
					meta: {
						...makeFormResult().meta,
						lastErrorMessage: "Read failed: no access",
					},
				}),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			const { container } = render(<NowForm table="incident" sysId="abc123" />);
			const stack = placementOf("Read failed: no access");
			const form = required(container, "form");
			expect(form.contains(stack)).toBe(true);
			// Ahead of the fields, and not in the action bar.
			expect(
				stack?.compareDocumentPosition(screen.getByTestId("field-name")) &
					Node.DOCUMENT_POSITION_FOLLOWING,
			).toBeTruthy();
			expect(stack?.closest(".ds-form__actions")).toBeNull();
		});

		it("puts a blocked save's reason in the action bar", async () => {
			rejectingSave();
			const { container } = render(<NowForm table="incident" sysId="abc123" />);
			submitForm(container);
			await waitFor(() =>
				expect(
					screen.getByText("This change was blocked by a rule on the server."),
				).toBeInTheDocument(),
			);
			expect(
				placementOf(
					"This change was blocked by a rule on the server.",
				)?.closest(".ds-form__actions"),
			).toBeInTheDocument();
		});

		it("floats what a rule said, and lets the user close it", async () => {
			rejectingSave();
			const { container } = render(<NowForm table="incident" sysId="abc123" />);
			submitForm(container);
			await waitFor(() =>
				expect(screen.getByText("this claim is locked")).toBeInTheDocument(),
			);
			// Portaled out of the form, unlike the save's own outcome above.
			const toast = placementOf("this claim is locked");
			expect(toast).toHaveClass("ds-notification-stack--toast");
			expect(container.contains(toast)).toBe(false);

			fireEvent.click(screen.getByRole("button", { name: "Dismiss message" }));
			expect(
				screen.queryByText("this claim is locked"),
			).not.toBeInTheDocument();
			// The action-bar message is inline, so it has no close button and stays.
			expect(
				screen.getByText("This change was blocked by a rule on the server."),
			).toBeInTheDocument();
		});

		it("puts the validation summary in the action bar", async () => {
			const { container } = render(
				<NowForm
					schema={requiredSchema}
					data={{ name: "" }}
					onChange={vi.fn()}
					actions={{ submit: { onSubmit: vi.fn() } }}
				/>,
			);
			submitForm(container);
			await waitFor(() =>
				expect(
					screen.getByText(/mandatory fields are not filled in: Name/),
				).toBeInTheDocument(),
			);
			expect(
				screen
					.getByText(/mandatory fields are not filled in: Name/)
					.closest(".ds-form__actions"),
			).toBeInTheDocument();
		});

		// The option is applied by `toFormMessages` in core, not by the service, so
		// this is the test that the wiring reaches that far.
		it("keeps a load message's markup when load.stripMarkup is off", () => {
			const raw =
				'This record is in the <a href="sys_scope.do?sys_id=c714">app</a>.';
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult({
					formMessages: [{ message: raw, level: "info" }],
				}),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			render(
				<NowForm
					table="incident"
					sysId="abc123"
					messageOptions={{ load: { stripMarkup: false } }}
				/>,
			);
			expect(screen.getByText(raw)).toBeInTheDocument();
		});

		it("reduces a load message to text by default", () => {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult({
					formMessages: [
						{
							message:
								'This record is in the <a href="sys_scope.do?sys_id=c714">app</a>.',
							level: "info",
						},
					],
				}),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			render(<NowForm table="incident" sysId="abc123" />);
			expect(
				screen.getByText("This record is in the app."),
			).toBeInTheDocument();
		});

		it("honours a bucket's display option", () => {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult({
					meta: {
						...makeFormResult().meta,
						lastErrorMessage: "Read failed: no access",
					},
				}),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			const { container } = render(
				<NowForm
					table="incident"
					sysId="abc123"
					messageOptions={{ load: { display: "toast" } }}
				/>,
			);
			const stack = placementOf("Read failed: no access");
			expect(stack).toHaveClass("ds-notification-stack--toast");
			expect(container.contains(stack)).toBe(false);
		});

		describe("onMessage", () => {
			it("suppresses the validation summary a consumer doesn't want", async () => {
				const { container } = render(
					<NowForm
						schema={requiredSchema}
						data={{ name: "" }}
						onChange={vi.fn()}
						messageOptions={{
							onMessage: (e) => {
								if (e.operation === "validate") e.preventDefault();
							},
						}}
						actions={{ submit: { onSubmit: vi.fn() } }}
					/>,
				);
				submitForm(container);
				// The field error still shows — only the summary was suppressed.
				await waitFor(() =>
					expect(
						screen.getByText("This field is required"),
					).toBeInTheDocument(),
				);
				expect(
					screen.queryByText(/mandatory fields are not filled in/),
				).not.toBeInTheDocument();
			});

			it("retargets a single message without touching the rest", async () => {
				rejectingSave();
				const { container } = render(
					<NowForm
						table="incident"
						sysId="abc123"
						messageOptions={{
							onMessage: (e) => {
								if (e.operation === "save") e.setDisplay("top");
							},
						}}
					/>,
				);
				submitForm(container);
				await waitFor(() =>
					expect(
						screen.getByText(
							"This change was blocked by a rule on the server.",
						),
					).toBeInTheDocument(),
				);
				const moved = placementOf(
					"This change was blocked by a rule on the server.",
				);
				expect(moved?.closest(".ds-form__actions")).toBeNull();
				expect(required(container, "form").contains(moved)).toBe(true);
				// The rule's own message was not in that bucket, so it still floats.
				expect(placementOf("this claim is locked")).toHaveClass(
					"ds-notification-stack--toast",
				);
			});
		});

		describe("when the action bar is elsewhere", () => {
			/** `hideActions` with no external bar leaves nobody offering `actionbar`. */
			it("falls back into the form when no action bar is mounted", async () => {
				rejectingSave();
				const { container } = render(
					<NowForm
						table="incident"
						sysId="abc123"
						actions={{ hideActions: true }}
					/>,
				);
				submitForm(container);
				await waitFor(() =>
					expect(
						screen.getByText(
							"This change was blocked by a rule on the server.",
						),
					).toBeInTheDocument(),
				);
				const stack = placementOf(
					"This change was blocked by a rule on the server.",
				);
				expect(required(container, "form").contains(stack)).toBe(true);
			});

			// The bar is a sibling of the form, so it reads the service through the
			// provider rather than through the form's own context.
			it("delivers them to an action bar mounted outside the form", async () => {
				rejectingSave();
				render(
					<NowFormProvider>
						<header data-testid="header">
							<NowFormActions />
						</header>
						<NowForm
							table="incident"
							sysId="abc123"
							actions={{ hideActions: true }}
						/>
					</NowFormProvider>,
				);
				fireEvent.click(screen.getByRole("button", { name: "Save" }));
				await waitFor(() =>
					expect(
						screen.getByText(
							"This change was blocked by a rule on the server.",
						),
					).toBeInTheDocument(),
				);
				expect(
					screen
						.getByText("This change was blocked by a rule on the server.")
						.closest("[data-testid='header']"),
				).toBeInTheDocument();
			});
		});
	});

	describe("create mode (no sysId)", () => {
		it("renders a Create button (not Save) and no Delete", () => {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult(),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			render(<NowForm table="incident" />);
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
			render(<NowForm table="incident" />);
			expect(vi.mocked(useGlideForm)).toHaveBeenCalledWith(
				"incident",
				"-1",
				undefined,
			);
		});

		it("inserts then calls onCreated with the new sysId, without reloading", async () => {
			const reload = vi.fn().mockResolvedValue(undefined);
			const submit = vi
				.fn()
				.mockResolvedValue(submitResult({ sysId: "new99" }));
			const onCreated = vi.fn();
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult(),
				loading: false,
				error: null,
				reload,
			});
			vi.mocked(useGlideSubmit).mockReturnValue({
				submit,
				status: "idle",
				error: null,
			});
			const { container } = render(
				<NowForm table="incident" onCreated={onCreated} />,
			);
			fireEvent.submit(container.querySelector("form") as HTMLFormElement);
			await waitFor(() => {
				expect(submit).toHaveBeenCalled();
				expect(onCreated).toHaveBeenCalledWith("new99");
			});
			expect(reload).not.toHaveBeenCalled();
		});

		/**
		 * A before rule fires on insert as much as on update, so a create can also
		 * come back `partial`. Create is where discarded input is least
		 * recoverable — there's no saved record on screen to compare against — so
		 * it has to report the same way an edit does.
		 */
		it("reports the fields a rule rewrote on insert, and still hands over the sysId", async () => {
			const reload = vi.fn().mockResolvedValue(undefined);
			const submit = vi.fn().mockResolvedValue(
				submitResult({
					sysId: "new99",
					status: "partial",
					fieldErrors: { name: ["The server saved a different value."] },
					fieldWriteErrors: [
						{
							field: "name",
							message: "The server saved a different value.",
							value: "SET BY RULE",
							submitted: "Ada",
						},
					],
					serverValues: { name: "SET BY RULE" },
				}),
			);
			const onCreated = vi.fn();
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult({ data: { name: "Ada" } }),
				loading: false,
				error: null,
				reload,
			});
			vi.mocked(useGlideSubmit).mockReturnValue({
				submit,
				status: "idle",
				error: null,
			});
			const { container } = render(
				<NowForm table="incident" onCreated={onCreated} />,
			);
			fireEvent.submit(container.querySelector("form") as HTMLFormElement);

			await waitFor(() =>
				expect(
					screen.getByText("The server saved a different value."),
				).toBeInTheDocument(),
			);
			expect(
				screen.getByText(/Saved, but the server replaced what you entered for/),
			).toBeInTheDocument();
			// The row exists: withholding its sys_id would leave the form in create
			// mode, where saving again would insert a second record.
			expect(onCreated).toHaveBeenCalledWith("new99");
			// Still no reload — the draft form is thrown away, not re-read.
			expect(reload).not.toHaveBeenCalled();
		});
	});

	describe("dirty check", () => {
		it("is dirty after an edit and clean again once save reloads the record", async () => {
			const submit = vi.fn().mockResolvedValue(submitResult());
			const reload = vi.fn().mockResolvedValue(undefined);
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult({ data: { name: "Alice", email: "" } }),
				loading: false,
				error: null,
				reload,
			});
			vi.mocked(useGlideSubmit).mockReturnValue({
				submit,
				status: "idle",
				error: null,
			});
			const { rerender } = render(
				<NowFormProvider>
					<DirtyProbe />
					<NowForm table="incident" sysId="abc123" />
				</NowFormProvider>,
			);
			expect(screen.getByTestId("dirty-probe")).toHaveTextContent("false:");
			fireEvent.change(screen.getByTestId("field-name"), {
				target: { value: "Bob" },
			});
			expect(screen.getByTestId("dirty-probe")).toHaveTextContent("true:name");

			fireEvent.click(screen.getByRole("button", { name: "Save" }));
			await waitFor(() => expect(submit).toHaveBeenCalled());
			// The Glide reload returns the saved value as the new baseline.
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult({ data: { name: "Bob", email: "" } }),
				loading: false,
				error: null,
				reload,
			});
			rerender(
				<NowFormProvider>
					<DirtyProbe />
					<NowForm table="incident" sysId="abc123" />
				</NowFormProvider>,
			);
			await waitFor(() =>
				expect(screen.getByTestId("dirty-probe")).toHaveTextContent("false:"),
			);
		});

		it("reports a field a data lookup recomputed, which bypasses setValue", async () => {
			vi.mocked(runDataLookup).mockResolvedValue([
				{ name: "priority", value: "1", displayValue: "1 - Critical" },
			]);
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult({
					schema: lookupSchema,
					data: { impact: "3", priority: "5" },
					dataLookupFields: priorityLookupFields,
				}),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			render(
				<NowFormProvider>
					<DirtyProbe />
					<NowForm table="incident" sysId="abc123" />
				</NowFormProvider>,
			);
			fireEvent.change(screen.getByTestId("field-impact"), {
				target: { value: "1" },
			});
			await waitFor(() =>
				expect(screen.getByTestId("dirty-probe")).toHaveTextContent(
					/^true:impact,priority$/,
				),
			);
		});

		it("clears a recomputed field again once a later lookup lands back on the loaded value", async () => {
			vi.mocked(runDataLookup)
				.mockResolvedValueOnce([
					{ name: "priority", value: "1", displayValue: "1 - Critical" },
				])
				.mockResolvedValueOnce([
					{ name: "priority", value: "5", displayValue: "5 - Planning" },
				]);
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult({
					schema: lookupSchema,
					data: { impact: "3", priority: "5" },
					dataLookupFields: priorityLookupFields,
				}),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			render(
				<NowFormProvider>
					<DirtyProbe />
					<NowForm table="incident" sysId="abc123" />
				</NowFormProvider>,
			);
			fireEvent.change(screen.getByTestId("field-impact"), {
				target: { value: "1" },
			});
			await waitFor(() =>
				expect(screen.getByTestId("dirty-probe")).toHaveTextContent(
					/^true:impact,priority$/,
				),
			);
			// Back to the loaded impact: the lookup recomputes the loaded priority
			// too, so neither field is dirty anymore.
			fireEvent.change(screen.getByTestId("field-impact"), {
				target: { value: "3" },
			});
			await waitFor(() =>
				expect(screen.getByTestId("dirty-probe")).toHaveTextContent(/^false:$/),
			);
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
				loading: false,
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
			render(<NowForm table="incident" sysId="abc123" />);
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
				loading: false,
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
			render(<NowForm table="incident" sysId="abc123" />);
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

		it("leaves fields without a widget out of a server action", async () => {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult({
					schema: unsavedSchema,
					data: { name: "Lab", watchers: "6816f79c,3d826bf0" },
				}),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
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
				reload: vi.fn().mockResolvedValue(undefined),
			});
			render(<NowForm table="incident" sysId="abc123" />);
			fireEvent.click(screen.getByRole("button", { name: "Resolve" }));
			await waitFor(() =>
				expect(vi.mocked(executeFormAction)).toHaveBeenCalledWith(
					expect.objectContaining({
						fields: [{ name: "name", value: "Lab", displayValue: "Lab" }],
					}),
				),
			);
		});

		function renderCreateWithAction(
			result: Awaited<ReturnType<typeof executeFormAction>>,
		) {
			const reload = vi.fn().mockResolvedValue(undefined);
			const onCreated = vi.fn();
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult(),
				loading: false,
				error: null,
				reload,
			});
			vi.mocked(useGlideActions).mockReturnValue({
				actions: actionsResult([
					{
						id: "a1",
						name: "Assign to me",
						actionName: "assign_to_me",
						order: 1,
						formStyle: null,
					},
				]),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			vi.mocked(executeFormAction).mockResolvedValueOnce(result);
			render(<NowForm table="incident" sysId="-1" onCreated={onCreated} />);
			fireEvent.click(screen.getByRole("button", { name: "Assign to me" }));
			return { reload, onCreated };
		}

		it("hands over the new sys_id when an action on a create form inserts", async () => {
			const { reload, onCreated } = renderCreateWithAction({
				operation: "insert",
				record: { sys_id: "new123", table: "incident" },
				messages: [],
			});
			await waitFor(() => expect(onCreated).toHaveBeenCalledWith("new123"));
			expect(onCreated).toHaveBeenCalledTimes(1);
			expect(reload).not.toHaveBeenCalled();
		});

		it("reloads the draft when an action on a create form doesn't insert", async () => {
			const { reload, onCreated } = renderCreateWithAction({
				record: { sys_id: "new123", table: "incident" },
				messages: [],
			});
			await waitFor(() => expect(reload).toHaveBeenCalled());
			expect(onCreated).not.toHaveBeenCalled();
		});

		function renderEditWithAssignToMe() {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult(),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			vi.mocked(useGlideActions).mockReturnValue({
				actions: actionsResult([
					{
						id: "a1",
						name: "Assign to me",
						actionName: "ws_assign_incident_to_me",
						order: 1,
						formStyle: null,
					},
				]),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			render(<NowForm table="incident" sysId="abc123" />);
			fireEvent.click(screen.getByRole("button", { name: "Assign to me" }));
		}

		it("shows the message an action's script pushed while refusing", async () => {
			vi.mocked(executeFormAction).mockResolvedValueOnce({
				record: { sys_id: "abc123", table: "incident" },
				messages: [
					{
						level: "negative",
						message: "Select one group as Assignment group",
					},
				],
			});
			renderEditWithAssignToMe();
			await waitFor(() =>
				expect(
					screen.getByText("Select one group as Assignment group"),
				).toBeInTheDocument(),
			);
		});

		it("shows the messages that come with a failed action", async () => {
			vi.mocked(executeFormAction).mockRejectedValueOnce(
				new GlideWriteFailure({
					kind: "unknown",
					message: "[ui] Invalid update",
					serverMessages: [{ level: "negative", message: "Add close notes" }],
					cause: null,
				}),
			);
			renderEditWithAssignToMe();
			await waitFor(() =>
				expect(screen.getByText("Add close notes")).toBeInTheDocument(),
			);
		});

		it("skips fetching platform actions when hidePlatformActions is set", () => {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult(),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			render(<NowForm table="incident" sysId="abc123" hidePlatformActions />);
			expect(vi.mocked(useGlideActions)).toHaveBeenCalledWith(
				"incident",
				"abc123",
				expect.objectContaining({ enabled: false }),
			);
		});

		it("also hides actions that rode along with the combined form response when hidePlatformActions is set", () => {
			vi.mocked(useGlideForm).mockReturnValue({
				form: makeFormResult({
					actions: actionsResult([
						{
							id: "a1",
							name: "Resolve",
							actionName: "resolve_incident",
							order: 1,
							formStyle: null,
						},
					]),
				}),
				loading: false,
				error: null,
				reload: vi.fn().mockResolvedValue(undefined),
			});
			render(<NowForm table="incident" sysId="abc123" hidePlatformActions />);
			expect(
				screen.queryByRole("button", { name: "Resolve" }),
			).not.toBeInTheDocument();
		});
	});
});

/* ─── validation ─── */

describe("NowForm — validation", () => {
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
			<NowForm
				schema={requiredSchema}
				data={{ name: "", email: "" }}
				onChange={vi.fn()}
				actions={{ submit: { onSubmit } }}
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

	it('does not block submit on an empty required field when the form mode is "readonly"', async () => {
		const onSubmit = vi.fn();
		const { container } = render(
			<NowForm
				schema={requiredSchema}
				data={{ name: "", email: "" }}
				onChange={vi.fn()}
				mode="readonly"
				actions={{ submit: { onSubmit } }}
			/>,
		);
		submit(container);
		await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
		expect(
			screen.queryByText("This field is required"),
		).not.toBeInTheDocument();
	});

	it("does not block submit on an empty required field with a <NowField readOnly> override", async () => {
		const onSubmit = vi.fn();
		const { container } = render(
			<NowForm
				schema={requiredSchema}
				data={{ name: "", email: "" }}
				onChange={vi.fn()}
				actions={{ submit: { onSubmit } }}
			>
				<NowField name="name" readOnly />
				<NowField name="email" />
			</NowForm>,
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
			<NowForm
				schema={requiredSchema}
				data={{ name: "Alice", email: "a@b.com" }}
				onChange={vi.fn()}
				actions={{ submit: { onSubmit } }}
			/>,
		);
		submit(container);
		await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
	});

	it("blocks submit on a JSON-Schema constraint violation", async () => {
		const onSubmit = vi.fn();
		const { container } = render(
			<NowForm
				schema={requiredSchema}
				data={{ name: "Alice", email: "nope" }}
				onChange={vi.fn()}
				actions={{ submit: { onSubmit } }}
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
			<NowForm
				schema={requiredSchema}
				defaultData={{ name: "", email: "" }}
				actions={{ submit: { onSubmit: vi.fn() } }}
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
			<NowForm
				schema={requiredSchema}
				defaultData={{ name: "", email: "nope" }}
				actions={{ submit: { onSubmit: vi.fn() } }}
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
			<NowForm
				schema={requiredSchema}
				data={{ name: "", email: "" }}
				actions={{ submit: { onSubmit: vi.fn() } }}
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
			<NowForm
				schema={simpleSchema}
				data={{ name: "Alice", email: "a@b.com" }}
				onChange={vi.fn()}
				actions={{ submit: { onSubmit } }}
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
			<NowForm
				schema={requiredSchema}
				data={{ name: "Alice", email: "a@b.com" }}
				onChange={vi.fn()}
				actions={{ submit: { onSubmit } }}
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
			<NowForm
				schema={requiredSchema}
				data={{ name: "Alice", email: "a@b.com" }}
				onChange={vi.fn()}
				actions={{ submit: { onSubmit } }}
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
					x: { message: string; level: "negative" | "neutral" | "caution" }[],
				) => void;
				preventDefault: () => void;
			}) => {
				e.setFormMessages([
					{ message: "Locked-out user cannot be Active", level: "negative" },
				]);
				e.preventDefault();
			},
		);
		const onChange = vi.fn();
		const { container, rerender } = render(
			<NowForm
				schema={simpleSchema}
				data={{ name: "Alice", email: "a@b.com" }}
				onChange={onChange}
				actions={{ submit: { onSubmit } }}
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
			<NowForm
				schema={simpleSchema}
				data={nextData}
				onChange={onChange}
				actions={{ submit: { onSubmit } }}
			/>,
		);
		await waitFor(() =>
			expect(
				screen.queryByText("Locked-out user cannot be Active"),
			).not.toBeInTheDocument(),
		);
	});

	it("keeps a failed action's message through a field edit", async () => {
		const onClick = vi.fn(() => {
			throw new Error("Assignment group is required");
		});
		render(
			<NowForm
				schema={simpleSchema}
				defaultData={{ name: "Alice", email: "a@b.com" }}
				actions={{ custom: [{ name: "assign", label: "Assign", onClick }] }}
			/>,
		);
		await act(async () => {
			fireEvent.click(screen.getByRole("button", { name: "Assign" }));
		});
		await waitFor(() =>
			expect(
				screen.getByText("Assignment group is required"),
			).toBeInTheDocument(),
		);

		fireEvent.change(screen.getByDisplayValue("Alice"), {
			target: { value: "Bob" },
		});
		// Unlike a validation summary, this reports what happened rather than
		// what's in the fields, so an edit doesn't make it stale.
		expect(
			screen.getByText("Assignment group is required"),
		).toBeInTheDocument();
	});

	it("keeps an open validation summary through an unrelated action's outcome", async () => {
		const onRefresh = vi.fn();
		const { container } = render(
			<NowForm
				schema={requiredSchema}
				data={{ name: "", email: "" }}
				onChange={vi.fn()}
				actions={{
					submit: { onSubmit: vi.fn() },
					custom: [{ name: "refresh", label: "Refresh", onClick: onRefresh }],
				}}
			/>,
		);
		submit(container);
		await waitFor(() =>
			expect(
				screen.getByText(/mandatory fields are not filled in: Name/),
			).toBeInTheDocument(),
		);

		await act(async () => {
			fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
		});
		await waitFor(() => expect(onRefresh).toHaveBeenCalledOnce());
		// The field is still empty — the summary shouldn't have looked resolved.
		expect(
			screen.getByText(/mandatory fields are not filled in: Name/),
		).toBeInTheDocument();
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
			<NowForm
				schema={simpleSchema}
				data={{ name: "Alice", email: "a@b.com" }}
				onChange={vi.fn()}
				actions={{ submit: { onSubmit } }}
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
					x: { message: string; level: "negative" | "neutral" | "caution" }[],
				) => void;
				preventDefault: () => void;
			}) => {
				e.setFormMessages([{ message: "Check A failed", level: "negative" }]);
				e.setFormMessages([{ message: "Check B failed", level: "negative" }]);
				e.preventDefault();
			},
		);
		const { container } = render(
			<NowForm
				schema={simpleSchema}
				data={{ name: "Alice", email: "a@b.com" }}
				onChange={vi.fn()}
				actions={{ submit: { onSubmit } }}
			/>,
		);
		submit(container);
		await waitFor(() =>
			expect(screen.getByText("Check A failed")).toBeInTheDocument(),
		);
		expect(screen.getByText("Check B failed")).toBeInTheDocument();
	});

	it("runs a field-level validate from <NowField> and blocks submit", async () => {
		const onSubmit = vi.fn();
		const { container } = render(
			<NowForm
				schema={simpleSchema}
				data={{ name: "bad", email: "" }}
				onChange={vi.fn()}
				actions={{ submit: { onSubmit } }}
			>
				<NowField
					name="name"
					validate={({ value }) => (value === "bad" ? "Name is taken" : null)}
				/>
			</NowForm>,
		);
		submit(container);
		await waitFor(() =>
			expect(screen.getByText("Name is taken")).toBeInTheDocument(),
		);
		expect(onSubmit).not.toHaveBeenCalled();
	});
});

/* ─── data-type validators (table mode) ─── */

describe("NowForm — data-type validators", () => {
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
		const submit = vi.fn().mockResolvedValue(submitResult());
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
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});

		const { container } = render(<NowForm table="incident" sysId="abc123" />);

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

/* ─── onSuccess / onError ─── */

describe("NowForm — onSuccess", () => {
	it('fires with operation:"submit" after a successful onSubmit', async () => {
		const onSuccess = vi.fn();
		const { container } = render(
			<NowForm
				schema={simpleSchema}
				data={{ name: "Ada", email: "" }}
				onChange={vi.fn()}
				actions={{ submit: { onSubmit: vi.fn() }, onSuccess }}
			/>,
		);
		submitForm(container);
		await waitFor(() =>
			expect(onSuccess).toHaveBeenCalledWith(
				expect.objectContaining({ operation: "submit" }),
			),
		);
	});

	it("does not fire when onSubmit calls preventDefault, in schema mode too", async () => {
		const onSuccess = vi.fn();
		const onSubmit = vi.fn((e: { preventDefault: () => void }) =>
			e.preventDefault(),
		);
		const { container } = render(
			<NowForm
				schema={simpleSchema}
				data={{ name: "Ada", email: "" }}
				onChange={vi.fn()}
				actions={{ submit: { onSubmit }, onSuccess }}
			/>,
		);
		submitForm(container);
		await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
		await act(async () => {});
		expect(onSuccess).not.toHaveBeenCalled();
	});

	it("does not fire when validation blocks the submit", async () => {
		const onSuccess = vi.fn();
		const onSubmit = vi.fn();
		const requiredSchema = {
			type: "object" as const,
			required: ["name"],
			properties: { name: { type: "string" as const, title: "Name" } },
		};
		const { container } = render(
			<NowForm
				schema={requiredSchema}
				data={{ name: "" }}
				onChange={vi.fn()}
				actions={{ submit: { onSubmit }, onSuccess }}
			/>,
		);
		submitForm(container);
		await waitFor(() =>
			expect(screen.getByText("This field is required")).toBeInTheDocument(),
		);
		expect(onSubmit).not.toHaveBeenCalled();
		expect(onSuccess).not.toHaveBeenCalled();
	});

	it("does not fire when onSubmit throws", async () => {
		const onSuccess = vi.fn();
		const onSubmit = vi.fn().mockRejectedValue(new Error("boom"));
		const { container } = render(
			<NowForm
				schema={simpleSchema}
				data={{ name: "Ada", email: "" }}
				onChange={vi.fn()}
				actions={{ submit: { onSubmit }, onSuccess }}
			/>,
		);
		submitForm(container);
		await waitFor(() => expect(onSubmit).toHaveBeenCalled());
		expect(onSuccess).not.toHaveBeenCalled();
	});

	it('fires with operation:"submit" after the auto-wired Glide save resolves, with no onSubmit needed', async () => {
		const onSuccess = vi.fn();
		const submit = vi.fn().mockResolvedValue(submitResult());
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit,
			status: "idle",
			error: null,
		});
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "Ada", email: "" } }),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		const { container } = render(
			<NowForm table="incident" sysId="abc123" actions={{ onSuccess }} />,
		);
		submitForm(container);
		await waitFor(() =>
			expect(onSuccess).toHaveBeenCalledWith(
				expect.objectContaining({ operation: "submit" }),
			),
		);
	});

	it("suppresses the default 'replaced fields' caution banner when preventDefault is called", async () => {
		const submit = vi.fn().mockResolvedValue(
			submitResult({
				status: "partial",
				fieldWriteErrors: [
					{ field: "name", message: "replaced", value: "Bob" },
				],
			}),
		);
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit,
			status: "idle",
			error: null,
		});
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "Ada" } }),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		const onSuccess = vi.fn(
			(e: { operation: string; preventDefault: () => void }) => {
				e.preventDefault();
			},
		);
		const { container } = render(
			<NowForm table="incident" sysId="abc123" actions={{ onSuccess }} />,
		);
		submitForm(container);
		await waitFor(() => expect(onSuccess).toHaveBeenCalledOnce());
		expect(screen.queryByText(/the server replaced/i)).not.toBeInTheDocument();
	});

	it("still shows the default 'replaced fields' caution banner when onSuccess itself throws", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		const submit = vi.fn().mockResolvedValue(
			submitResult({
				status: "partial",
				fieldWriteErrors: [
					{ field: "name", message: "replaced", value: "Bob" },
				],
			}),
		);
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit,
			status: "idle",
			error: null,
		});
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "Ada" } }),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		const { container } = render(
			<NowForm
				table="incident"
				sysId="abc123"
				actions={{
					onSuccess: () => {
						throw new Error("boom in onSuccess");
					},
				}}
			/>,
		);
		submitForm(container);
		await waitFor(() =>
			expect(screen.getByText(/the server replaced/i)).toBeInTheDocument(),
		);
		expect(errorSpy).toHaveBeenCalled();
		errorSpy.mockRestore();
	});

	it("does not report a submit failure when onSuccess itself throws (the save already succeeded)", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		const submit = vi.fn().mockResolvedValue(submitResult());
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit,
			status: "idle",
			error: null,
		});
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "Ada" } }),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		const onError = vi.fn();
		const { container } = render(
			<NowForm
				table="incident"
				sysId="abc123"
				actions={{
					onSuccess: () => {
						throw new Error("boom in onSuccess");
					},
					onError,
				}}
			/>,
		);
		submitForm(container);
		await waitFor(() => expect(submit).toHaveBeenCalled());
		await waitFor(() => expect(errorSpy).toHaveBeenCalled());
		// The throw is a bug in the consumer's callback, not a failed save — it
		// must not be re-reported through onError or the negative save banner.
		expect(onError).not.toHaveBeenCalled();
		errorSpy.mockRestore();
	});
});

describe("NowForm — onError", () => {
	it('fires with operation:"submit" and the normalized error when the default save fails', async () => {
		const onError = vi.fn();
		const submit = vi.fn().mockRejectedValue(
			new GlideWriteFailure({
				kind: "business-rule-abort",
				message: "This change was blocked by a rule on the server.",
				status: 403,
				cause: new Error("boom"),
			}),
		);
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit,
			status: "idle",
			error: null,
		});
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "Ada" } }),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		const { container } = render(
			<NowForm table="incident" sysId="abc123" actions={{ onError }} />,
		);
		submitForm(container);
		await waitFor(() =>
			expect(onError).toHaveBeenCalledWith(
				expect.objectContaining({
					operation: "submit",
					error: expect.objectContaining({
						message: "This change was blocked by a rule on the server.",
					}),
				}),
			),
		);
	});

	it("suppresses the default negative banner when preventDefault is called", async () => {
		const submit = vi.fn().mockRejectedValue(
			new GlideWriteFailure({
				kind: "business-rule-abort",
				message: "This change was blocked by a rule on the server.",
				status: 403,
				cause: new Error("boom"),
			}),
		);
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit,
			status: "idle",
			error: null,
		});
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "Ada" } }),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		const onError = vi.fn(
			(e: { operation: string; preventDefault: () => void }) => {
				e.preventDefault();
			},
		);
		const { container } = render(
			<NowForm table="incident" sysId="abc123" actions={{ onError }} />,
		);
		submitForm(container);
		await waitFor(() => expect(onError).toHaveBeenCalledOnce());
		expect(
			screen.queryByText("This change was blocked by a rule on the server."),
		).not.toBeInTheDocument();
	});

	it("still shows the default negative banner when onError itself throws", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		const submit = vi.fn().mockRejectedValue(
			new GlideWriteFailure({
				kind: "business-rule-abort",
				message: "This change was blocked by a rule on the server.",
				status: 403,
				cause: new Error("boom"),
			}),
		);
		vi.mocked(useGlideSubmit).mockReturnValue({
			submit,
			status: "idle",
			error: null,
		});
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult({ data: { name: "Ada" } }),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		const { container } = render(
			<NowForm
				table="incident"
				sysId="abc123"
				actions={{
					onError: () => {
						throw new Error("boom in onError");
					},
				}}
			/>,
		);
		submitForm(container);
		await waitFor(() =>
			expect(
				screen.getByText("This change was blocked by a rule on the server."),
			).toBeInTheDocument(),
		);
		expect(errorSpy).toHaveBeenCalled();
		errorSpy.mockRestore();
	});

	it('fires with operation:"delete" when the default delete fails', async () => {
		const onError = vi.fn();
		const remove = vi.fn().mockRejectedValue(
			new GlideWriteFailure({
				kind: "business-rule-abort",
				message: "This change was blocked by a rule on the server.",
				status: 403,
				cause: new Error("boom"),
			}),
		);
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		vi.mocked(useGlideDelete).mockReturnValue({
			remove,
			status: "idle",
			error: null,
		});
		render(<NowForm table="incident" sysId="abc123" actions={{ onError }} />);
		fireEvent.click(screen.getByRole("button", { name: "Delete" }));
		const dialog = await screen.findByRole("alertdialog");
		fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));
		await waitFor(() =>
			expect(onError).toHaveBeenCalledWith(
				expect.objectContaining({ operation: "delete" }),
			),
		);
	});

	it("does not report a delete failure when onSuccess itself throws (the delete already succeeded)", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		const remove = vi.fn().mockResolvedValue([]);
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		vi.mocked(useGlideDelete).mockReturnValue({
			remove,
			status: "idle",
			error: null,
		});
		const onError = vi.fn();
		render(
			<NowForm
				table="incident"
				sysId="abc123"
				actions={{
					onSuccess: () => {
						throw new Error("boom in onSuccess");
					},
					onError,
				}}
			/>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Delete" }));
		const dialog = await screen.findByRole("alertdialog");
		fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));
		await waitFor(() => expect(remove).toHaveBeenCalled());
		await waitFor(() => expect(errorSpy).toHaveBeenCalled());
		expect(onError).not.toHaveBeenCalled();
		errorSpy.mockRestore();
	});

	it("still shows the default negative banner for a failed delete when onError itself throws", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		const remove = vi.fn().mockRejectedValue(
			new GlideWriteFailure({
				kind: "business-rule-abort",
				message: "This change was blocked by a rule on the server.",
				status: 403,
				cause: new Error("boom"),
			}),
		);
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		vi.mocked(useGlideDelete).mockReturnValue({
			remove,
			status: "idle",
			error: null,
		});
		render(
			<NowForm
				table="incident"
				sysId="abc123"
				actions={{
					onError: () => {
						throw new Error("boom in onError");
					},
				}}
			/>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Delete" }));
		const dialog = await screen.findByRole("alertdialog");
		fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));
		await waitFor(() =>
			expect(
				screen.getByText("This change was blocked by a rule on the server."),
			).toBeInTheDocument(),
		);
		expect(errorSpy).toHaveBeenCalled();
		errorSpy.mockRestore();
	});
});

/* ─── widgetMap ─── */

describe("NowForm — widgetMap", () => {
	it("uses widgetMap by schema type instead of the built-ins when the field's type matches", () => {
		const customWidget = (ctx: WidgetContext) => (
			<div data-testid={`custom-${ctx.name}`} />
		);
		const schema = {
			type: "object" as const,
			properties: { active: { type: "boolean" as const, title: "Active" } },
		};
		render(<NowForm schema={schema} widgetMap={{ boolean: customWidget }} />);
		expect(screen.getByTestId("custom-active")).toBeInTheDocument();
		expect(vi.mocked(resolveWidget)).not.toHaveBeenCalled();
	});

	it("prefers a format match over a type match when both are present", () => {
		const byFormat = (ctx: WidgetContext) => (
			<div data-testid={`format-${ctx.name}`} />
		);
		const byType = (ctx: WidgetContext) => (
			<div data-testid={`type-${ctx.name}`} />
		);
		const schema = {
			type: "object" as const,
			properties: {
				start: { type: "string" as const, format: "date", title: "Start" },
			},
		};
		render(
			<NowForm
				schema={schema}
				widgetMap={{ date: byFormat, string: byType }}
			/>,
		);
		expect(screen.getByTestId("format-start")).toBeInTheDocument();
		expect(screen.queryByTestId("type-start")).not.toBeInTheDocument();
	});

	it("falls back to the built-ins when no widgetMap entry matches the field", () => {
		const schema = {
			type: "object" as const,
			properties: { name: { type: "string" as const, title: "Name" } },
		};
		render(<NowForm schema={schema} widgetMap={{ boolean: () => null }} />);
		expect(screen.getByTestId("field-name")).toBeInTheDocument();
	});

	it("still lets a <NowField render> override win over widgetMap", () => {
		const schema = {
			type: "object" as const,
			properties: { name: { type: "string" as const, title: "Name" } },
		};
		render(
			<NowForm
				schema={schema}
				selective
				widgetMap={{ string: () => <div data-testid="mapped" /> }}
			>
				<NowField name="name" render={() => <div data-testid="rendered" />} />
			</NowForm>,
		);
		expect(screen.getByTestId("rendered")).toBeInTheDocument();
		expect(screen.queryByTestId("mapped")).not.toBeInTheDocument();
	});

	it("lets an explicit <NowField widget> win over a matching widgetMap entry", () => {
		const mapped = () => <div data-testid="mapped" />;
		render(
			<NowForm schema={simpleSchema} selective widgetMap={{ string: mapped }}>
				<NowField name="name" widget="textarea" />
			</NowForm>,
		);
		expect(screen.queryByTestId("mapped")).not.toBeInTheDocument();
		expect(vi.mocked(resolveWidget)).toHaveBeenCalledWith(
			expect.any(Object),
			expect.objectContaining({ "ui:widget": "textarea" }),
		);
	});

	it("looks up a field's ui:widget name in widgetMap", () => {
		const rating = (ctx: WidgetContext) => (
			<div data-testid={`rating-${ctx.name}`} />
		);
		render(
			<NowForm
				schema={simpleSchema}
				selective
				widgetMap={{ rating, string: () => <div data-testid="mapped" /> }}
			>
				<NowField name="name" widget="rating" />
			</NowForm>,
		);
		expect(screen.getByTestId("rating-name")).toBeInTheDocument();
		expect(screen.queryByTestId("mapped")).not.toBeInTheDocument();
		expect(vi.mocked(resolveWidget)).not.toHaveBeenCalled();
	});

	it.each([
		"toString",
		"__proto__",
		"constructor",
	])("ignores inherited Object.prototype keys like %s", (name) => {
		const rating = () => <div data-testid="rating" />;
		render(
			<NowForm schema={simpleSchema} selective widgetMap={{ rating }}>
				<NowField name="name" widget={name} />
			</NowForm>,
		);
		expect(screen.getByTestId("field-name")).toBeInTheDocument();
		expect(vi.mocked(resolveWidget)).toHaveBeenCalledWith(
			expect.any(Object),
			expect.objectContaining({ "ui:widget": name }),
		);
	});
});

/* ─── allowDangerousMarkup ─── */

describe("NowForm — allowDangerousMarkup", () => {
	it("keeps a rule's markup characters verbatim when set", async () => {
		const remove = vi
			.fn()
			.mockResolvedValue([
				{ level: "neutral", message: "<b>Linked</b> tasks" },
			]);
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		vi.mocked(useGlideDelete).mockReturnValue({
			remove,
			status: "idle",
			error: null,
		});
		render(<NowForm table="incident" sysId="abc123" allowDangerousMarkup />);
		fireEvent.click(screen.getByRole("button", { name: "Delete" }));
		const dialog = await screen.findByRole("alertdialog");
		fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));
		await waitFor(() =>
			expect(screen.getByText("<b>Linked</b> tasks")).toBeInTheDocument(),
		);
	});

	it("lets an explicit messageOptions.session.stripMarkup win over allowDangerousMarkup", async () => {
		const remove = vi
			.fn()
			.mockResolvedValue([
				{ level: "neutral", message: "<b>Linked</b> tasks" },
			]);
		vi.mocked(useGlideForm).mockReturnValue({
			form: makeFormResult(),
			loading: false,
			error: null,
			reload: vi.fn().mockResolvedValue(undefined),
		});
		vi.mocked(useGlideDelete).mockReturnValue({
			remove,
			status: "idle",
			error: null,
		});
		render(
			<NowForm
				table="incident"
				sysId="abc123"
				allowDangerousMarkup
				messageOptions={{ session: { stripMarkup: true } }}
			/>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Delete" }));
		const dialog = await screen.findByRole("alertdialog");
		fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));
		await waitFor(() =>
			expect(screen.getByText("Linked tasks")).toBeInTheDocument(),
		);
	});

	it("logs a console warning once when enabled", () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		render(<NowForm schema={simpleSchema} allowDangerousMarkup />);
		expect(warn).toHaveBeenCalledWith(
			expect.stringContaining("allowDangerousMarkup"),
		);
		warn.mockRestore();
	});
});
