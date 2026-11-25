import {
	type FormMode,
	NowForm,
	ToggleGroup,
	ToggleGroupItem,
} from "@servicenow/nui-react";
import { useState } from "react";
import { SegmentedWidget } from "./SegmentedWidget";
import { incidentSchema, incidentUi, priorityOf, RESOLVED } from "./schema";

const initial: Record<string, unknown> = {
	number: "INC0010023",
	caller: "Abel Tuter",
	category: "network",
	subcategory: "vpn",
	state: "2",
	impact: "2",
	urgency: "1",
	priority: priorityOf("2", "1"),
	vip: false,
	short_description: "VPN drops every few minutes",
	description: "Started after the client update on Monday. Munich office only.",
};

export default function App() {
	const [data, setData] = useState(initial);
	const [mode, setMode] = useState<FormMode>("edit");

	return (
		<div style={{ display: "grid", gap: 16 }}>
			<ToggleGroup
				type="single"
				aria-label="Form mode"
				value={mode}
				onValueChange={(next) => next && setMode(next as FormMode)}
			>
				<ToggleGroupItem value="edit">Edit</ToggleGroupItem>
				<ToggleGroupItem value="readonly">Read-only</ToggleGroupItem>
				<ToggleGroupItem value="display">Display</ToggleGroupItem>
			</ToggleGroup>

			<NowForm
				schema={incidentSchema(data)}
				ui={incidentUi(data)}
				data={data}
				mode={mode}
				widgetMap={{ segmented: SegmentedWidget }}
				onChange={(next, change) => {
					// Derived and dependent fields.
					if (change.field === "impact" || change.field === "urgency") {
						next = { ...next, priority: priorityOf(next.impact, next.urgency) };
					}
					if (change.field === "category") next = { ...next, subcategory: "" };
					setData(next);
				}}
				actions={{
					submit: {
						label: "Update",
						onSubmit: async ({ data, setFieldErrors }) => {
							// Checks beyond the schema run here, after the built-in ones pass.
							const notes = String(data.close_notes ?? "");
							if (data.state === RESOLVED && notes.length < 20) {
								setFieldErrors({
									close_notes: ["Describe the fix in at least 20 characters."],
								});
								throw new Error("Resolution notes are too short.");
							}
							await new Promise((resolve) => setTimeout(resolve, 600));
							console.log("Saved", data);
						},
					},
					cancel: { onCancel: () => setData(initial) },
					custom: [
						{
							name: "resolve",
							label: "Resolve",
							hidden: ({ data }) => data.state === RESOLVED,
							onClick: () => setData((prev) => ({ ...prev, state: RESOLVED })),
						},
					],
					onSuccess: () => console.log("onSuccess fired"),
				}}
			/>
		</div>
	);
}
