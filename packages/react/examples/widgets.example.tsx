import { optionsOf } from "@servicenow/nui-core";
import type { ReactWidget } from "@servicenow/nui-react";
import { FieldWrapper } from "@servicenow/nui-react/FieldWrapper";
import { NowForm } from "@servicenow/nui-react/NowForm";
import { ToggleGroup, ToggleGroupItem } from "@servicenow/nui-react/Toggle";

// Render choice fields marked `ui:widget: "segmented"` as a toggle group
// instead of a select.
const segmented: ReactWidget = (ctx) => (
	<FieldWrapper ctx={ctx}>
		<ToggleGroup
			type="single"
			aria-label={ctx.name}
			value={String(ctx.value ?? "")}
			onValueChange={(next) => next && ctx.setValue(next)}
		>
			{optionsOf(ctx.schema).map((option) => (
				<ToggleGroupItem key={option.value} value={option.value}>
					{option.label}
				</ToggleGroupItem>
			))}
		</ToggleGroup>
	</FieldWrapper>
);

const schema = {
	type: "object" as const,
	properties: {
		impact: {
			type: "string" as const,
			title: "Impact",
			enum: ["1", "2", "3"],
		},
	},
};

export default function Example() {
	return (
		<NowForm
			schema={schema}
			ui={{ fields: { impact: { "ui:widget": "segmented" } } }}
			widgetMap={{ segmented }}
		/>
	);
}
