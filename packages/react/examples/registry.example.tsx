import { optionsOf } from "@servicenow/core-components";
import { FieldWrapper } from "@servicenow/react-components/FieldWrapper";
import {
	registerWidget,
	setFallbackWidget,
} from "@servicenow/react-components/registry";
import {
	ToggleGroup,
	ToggleGroupItem,
} from "@servicenow/react-components/Toggle";

// Render choice fields marked `ui:widget: "segmented"` as a toggle group
// instead of a select. `matchUiWidget("segmented")` would do the matching, but
// it ranks 20 — the same as the built-in `ui:widget` widgets. Returning 100
// puts this above every built-in, which is the point of a consumer override.
registerWidget({
	tester: (_schema, ui) => (ui?.["ui:widget"] === "segmented" ? 100 : false),
	widget: (ctx) => (
		<FieldWrapper ctx={ctx}>
			<ToggleGroup
				type="single"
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
	),
});

// What renders when no tester matches at all. The package ships a fallback
// already; override it to make gaps loud in development.
setFallbackWidget((ctx) => (
	<FieldWrapper ctx={ctx}>
		<em>No widget for {ctx.name}</em>
	</FieldWrapper>
));

export default function Example() {
	// Registration happens at module scope, so there's nothing to render.
	return null;
}
