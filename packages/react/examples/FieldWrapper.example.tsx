import { isReadOnly } from "@servicenow/core-components";
import { FieldWrapper } from "@servicenow/react-components/FieldWrapper";
import { Input } from "@servicenow/react-components/Input";
import { registerWidget } from "@servicenow/react-components/registry";

// A custom widget for `type: "string"` fields marked `ui:widget: "sysid"`.
// `FieldWrapper` supplies the label, the required marker, the `data-field`
// hook, and the hint tooltip, so the widget only renders its control.
registerWidget({
	tester: (_schema, ui) => (ui?.["ui:widget"] === "sysid" ? 10 : 0),
	widget: (ctx) => (
		<FieldWrapper ctx={ctx} modifier="monospace">
			<Input
				value={String(ctx.value ?? "")}
				readOnly={isReadOnly(ctx)}
				invalid={!!ctx.errors?.length}
				style={{ fontFamily: "monospace" }}
				onChange={(event) => ctx.setValue(event.target.value)}
			/>
		</FieldWrapper>
	),
});

export default function Example() {
	// Widgets are registered at module scope; this file exists to be typechecked
	// alongside the docs, so the component itself has nothing to render.
	return null;
}
