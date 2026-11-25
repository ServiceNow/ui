import { isEditable, optionsOf } from "@servicenow/nui-core";
import {
	FieldWrapper,
	type ReactWidget,
	ToggleGroup,
	ToggleGroupItem,
} from "@servicenow/nui-react";

/** Renders a choice field as a row of toggle buttons instead of a select.
 * Fields opt in with `"ui:widget": "segmented"`. */
export const SegmentedWidget: ReactWidget = (ctx) => {
	const editable = isEditable(ctx);
	return (
		<FieldWrapper ctx={ctx}>
			<ToggleGroup
				type="single"
				aria-label={ctx.name}
				value={String(ctx.value ?? "")}
				disabled={!editable}
				onValueChange={(next) => editable && next && ctx.setValue(next)}
			>
				{optionsOf(ctx.schema).map((option) => (
					<ToggleGroupItem key={option.value} value={option.value}>
						{option.label}
					</ToggleGroupItem>
				))}
			</ToggleGroup>
		</FieldWrapper>
	);
};
