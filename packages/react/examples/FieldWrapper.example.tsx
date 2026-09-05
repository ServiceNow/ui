import { isReadOnly } from "@servicenow/core-components";
import { FieldWrapper } from "@servicenow/react-components/FieldWrapper";
import { Input } from "@servicenow/react-components/Input";
import { registerWidget } from "@servicenow/react-components/registry";

// A custom widget for `type: "string"` fields marked `ui:widget: "sysid"`.
// `FieldWrapper` supplies the label (wired to the control via `id`/`htmlFor`),
// the required marker, the `data-field` hook, and the hint (as a tooltip, and
// as a hidden, always-in-the-DOM span so it's still `aria-describedby`-able
// while the tooltip is closed). `Input` reads that same wiring on its own —
// `id`/`aria-describedby`/`aria-invalid` — so this widget doesn't set them.
registerWidget({
	tester: (_schema, ui) => (ui?.["ui:widget"] === "sysid" ? 10 : 0),
	widget: (ctx) => (
		<FieldWrapper ctx={ctx} modifier="monospace">
			<Input
				value={String(ctx.value ?? "")}
				readOnly={isReadOnly(ctx)}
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
