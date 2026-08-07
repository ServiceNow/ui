# FieldWrapper

The standard label-and-layout wrapper every form widget renders inside.

```ts
import { FieldWrapper } from "@servicenow/react-components/FieldWrapper";
```

## When to use

- Inside a custom widget, so it inherits the form's label, required marker, hint
  tooltip, and layout hooks.
- Inside a [`NowSchemaField`](./NowSchemaField.md) `render` function, for the same
  reason.

You never render this in application code — it takes a `WidgetContext`, which only
exists inside a widget.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/FieldWrapper.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/FieldWrapper.example.tsx -->
```tsx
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
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/FieldWrapper.props.generated.md) -->
<!-- The below content is automatically added from ./generated/FieldWrapper.props.generated.md -->
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `ctx` | `WidgetContext` | Yes | - |  |
| `modifier` | `string` | No | - | Optional modifier appended as `ds-form__field--{modifier}`. |
| `showLabel` | `boolean` | No | - | Some widgets (boolean, radio) own their own labels — pass `false` to skip. |
| `labelTag` | `'label' \| 'legend'` | No | - | Custom <label> element (e.g. radio uses <legend>). |
| `children` | `React.ReactNode` | Yes | - |  |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/FieldWrapper.types.generated.md) -->
<!-- The below content is automatically added from ./generated/FieldWrapper.types.generated.md -->
_`FieldWrapper` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## What it renders

```html
<div class="ds-form__field" data-field="assigned_to">
	<label class="ds-form__label">Assigned to</label>
	<!-- your control -->
</div>
```

Plus:

- A required marker (`*` and the `--required` class) — but only when the field is
  actually fillable. A read-only, disabled, or display-mode field drops it, since
  asking for a value the user can't enter is misleading.
- The field's hint as a **tooltip** on the label + control, not as inline subtext.
  That matches the platform form. No hint, no tooltip, no wrapper.
- Any non-`ui:` keys from the field's UI options spread onto the `<div>` as HTML
  attributes, with `class`/`className` merged into the wrapper's class.

## Widgets that own their labels

A boolean or radio widget renders its own label — the checkbox's label sits beside
the box, and a radio group needs a `<legend>` rather than a `<label>`. Two props
cover that:

```tsx
{/* The Checkbox supplies its own label text. */}
<FieldWrapper ctx={ctx} showLabel={false}>
	<Checkbox label={labelOf(ctx)} … />
</FieldWrapper>

{/* A radio group's label is a legend. */}
<FieldWrapper ctx={ctx} labelTag="legend">
	<RadioGroup …>…</RadioGroup>
</FieldWrapper>
```

`modifier` appends `ds-form__field--{modifier}` for a layout variant.

## Also exported

`withHintTooltip(hint, element)` wraps an element in the hint tooltip and returns it
unchanged when there's no hint. It's what `FieldWrapper` uses internally, exported
for the widgets that render their own wrapper and still want the tooltip.

`extraHtmlAttrs(ui)` splits a field's UI options into `{ extraClass, attrs }` — the
same pass `FieldWrapper` does before spreading them.

## Accessibility

- The `<label>` is not wired to your control with `htmlFor` — the wrapper can't know
  which descendant is the control. If the control isn't self-labelling, give it
  `aria-label` or point `aria-labelledby` at the label yourself.
- The hint is a tooltip, so it doesn't reach touch users and is easy to miss.
  Anything a user must read to fill the field in correctly belongs in the label or
  in a validation message, not the hint.
- It renders a `<div>`, not a `<fieldset>`. For a group of controls, use
  `labelTag="legend"` *and* wrap the group in your own `<fieldset>` — a bare
  `<legend>` outside a fieldset carries no grouping semantics.
- Reflect `ctx.errors` on your control (`invalid={!!ctx.errors?.length}`). The
  wrapper doesn't render the messages; the form does.
