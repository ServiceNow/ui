import { optionsOf } from "@servicenow/nui-core";
import {
	FieldWrapper,
	NowForm,
	type ReactWidget,
	ToggleGroup,
	ToggleGroupItem,
} from "@servicenow/nui-react";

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
