import { isReadOnly } from "@servicenow/nui-core";
import type { ReactWidget } from "@servicenow/nui-react";
import { FieldWrapper } from "@servicenow/nui-react/FieldWrapper";
import { Input } from "@servicenow/nui-react/Input";
import { NowForm } from "@servicenow/nui-react/NowForm";

// A custom widget for `type: "string"` fields marked `ui:widget: "sysid"`.
// `FieldWrapper` supplies the label (wired to the control via `id`/`htmlFor`),
// the required marker, the `data-field` hook, and the hint (as a tooltip, and
// as a hidden, always-in-the-DOM span so it's still `aria-describedby`-able
// while the tooltip is closed). `Input` reads that same wiring on its own —
// `id`/`aria-describedby`/`aria-invalid` — so this widget doesn't set them.
const sysid: ReactWidget = (ctx) => (
	<FieldWrapper ctx={ctx} modifier="monospace">
		<Input
			value={String(ctx.value ?? "")}
			readOnly={isReadOnly(ctx)}
			style={{ fontFamily: "monospace" }}
			onChange={(event) => ctx.setValue(event.target.value)}
		/>
	</FieldWrapper>
);

const schema = {
	type: "object" as const,
	properties: {
		caller: { type: "string" as const, title: "Caller sys_id" },
	},
};

export default function Example() {
	return (
		<NowForm
			schema={schema}
			ui={{ fields: { caller: { "ui:widget": "sysid" } } }}
			widgetMap={{ sysid }}
		/>
	);
}
