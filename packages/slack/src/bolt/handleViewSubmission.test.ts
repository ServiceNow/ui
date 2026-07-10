import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearSlackForms, registerSlackForm } from "../form-registry";
import { encodePrivateMetadata } from "../private-metadata";
import { clearWidgets, registerWidget } from "../registry";
import { registerDefaultWidgets } from "../widgets/index";
import { handleViewSubmission } from "./handleViewSubmission";

beforeEach(() => {
	clearSlackForms();
	clearWidgets();
	registerDefaultWidgets();
});

function stateValues(values: Record<string, unknown>) {
	const out: Record<string, Record<string, unknown>> = {};
	for (const [blockId, value] of Object.entries(values)) {
		out[blockId] = { [blockId]: value };
	}
	return out;
}

describe("handleViewSubmission", () => {
	it("parses every field, acks with no args, and calls onSubmit with the new values", async () => {
		const onSubmit = vi.fn();
		registerSlackForm("f1", {
			title: "Edit",
			schema: {
				type: "object",
				properties: {
					name: { type: "string", title: "Name" },
					active: { type: "boolean", title: "Active" },
					age: { type: "number", title: "Age" },
				},
			},
			onSubmit,
		});

		const ack = vi.fn();
		const view = {
			private_metadata: encodePrivateMetadata({
				formId: "f1",
				values: { name: "old", active: false, age: 1 },
			}),
			state: {
				values: stateValues({
					f_name: { type: "plain_text_input", value: "Ada" },
					f_active: {
						type: "checkboxes",
						selected_options: [
							{ value: "true", text: { type: "plain_text", text: "Active" } },
						],
					},
					f_age: { type: "number_input", value: "42" },
				}),
			},
		};

		await handleViewSubmission({ ack, view } as any);

		expect(ack).toHaveBeenCalledWith();
		expect(onSubmit).toHaveBeenCalledWith({
			values: { name: "Ada", active: true, age: 42 },
			meta: undefined,
		});
	});

	it("reports response_action: errors and skips onSubmit when a widget's validate fails", async () => {
		registerWidget({
			tester: () => 100,
			widget: {
				render: (ctx) => ({
					type: "section",
					block_id: ctx.blockId,
					text: { type: "mrkdwn", text: "n/a" },
				}),
				parseAction: (_ctx, raw) => raw.value ?? "",
				validate: (_ctx, value) =>
					value ? undefined : "This field is required.",
			},
		});

		const onSubmit = vi.fn();
		registerSlackForm("f2", {
			title: "Edit",
			schema: {
				type: "object",
				properties: { name: { type: "string", title: "Name" } },
			},
			onSubmit,
		});

		const ack = vi.fn();
		const view = {
			private_metadata: encodePrivateMetadata({
				formId: "f2",
				values: { name: "Ada" },
			}),
			state: {
				values: stateValues({
					f_name: { type: "plain_text_input", value: "" },
				}),
			},
		};

		await handleViewSubmission({ ack, view } as any);

		expect(ack).toHaveBeenCalledWith({
			response_action: "errors",
			errors: { f_name: "This field is required." },
		});
		expect(onSubmit).not.toHaveBeenCalled();
	});
});
