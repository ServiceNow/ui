# FieldWrapper

The standard label-and-layout wrapper every form widget renders inside.

```ts
import { FieldWrapper } from "@servicenow/ui-react";
```

Import it from the same entry as the `NowForm` it renders under, so the label stays
wired to the field (see [Import paths](../README.md#import-paths)).

## When to use

- Inside a custom widget, so it inherits the form's label, required marker, hint
  tooltip, and layout hooks.
- Inside a [`NowField`](./NowField.md) `render` function, for the same
  reason.

You never render this in application code — it takes a `WidgetContext`, which only
exists inside a widget.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/FieldWrapper.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/FieldWrapper.example.tsx -->
```tsx
import {
	FieldWrapper,
	Input,
	NowForm,
	type ReactWidget,
} from "@servicenow/ui-react";
import { isReadOnly } from "@servicenow/ui-sdk";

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
### `FieldA11y`

A field's id/describedby/invalid state, published by `<NowForm>` around each field so `Input`/`Textarea`/`Select`/`Typeahead` can wire their own `id`/`aria-describedby`/`aria-invalid` without every widget author threading `ctx.errors` through by hand. An explicit prop on the control always wins over what this reports.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `id` | `string` | Yes | - | Target of the field's `<label htmlFor>`, and the control's own `id`. |
| `hintId` | `string \| undefined` | Yes | - | `id` of the field's hint text, when it has one — always in the DOM (not just while the tooltip is open) so it stays describable. |
| `describedBy` | `string \| undefined` | Yes | - | Space-separated ids of the hint/error text describing this field. Feed straight to `aria-describedby`. |
| `invalid` | `boolean` | Yes | - | Whether this field currently has validation errors. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## What it renders

Inside a `<NowForm>` field, where `FieldWrapper` also has an id to point at:

```html
<div class="ds-form__field" data-field="assigned_to">
	<label class="ds-form__label" for="«field id»">Assigned to</label>
	<!-- your control, wired to «field id» if it's one of ours -->
</div>
```

Outside a field (a standalone render, most unit tests) there's no id to point
at, so the `<label>` renders without `for`.

Plus:

- A required marker (a `ds-form__required-marker` span holding `*`, plus the
  `ds-form__label--required` class on the label) — but only when the field is
  actually fillable. A read-only, disabled, or display-mode field drops it, since
  asking for a value the user can't enter is misleading.
- The field's hint as a **tooltip** on the label + control (matching the platform
  form) *and*, inside a NowForm field, as a visually-hidden span kept in the DOM
  regardless of the tooltip's open state, so it stays `aria-describedby`-able. The
  span needs the field's hint id, so a standalone render gets the tooltip only. No
  hint, no tooltip, no hidden span.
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

`useFieldA11y()` returns the nearest field's `{ id, hintId, describedBy, invalid }`
(see the [`FieldA11y`](#fielda11y) type above), or `null` outside a `<NowForm>`
field. `Input`/`Textarea`/`Select`/`Typeahead` call it themselves; reach for it
directly only when a widget's control isn't one of those.

## Accessibility

- Inside a `<NowForm>` field, `FieldWrapper` points the `<label>`'s `htmlFor` at
  that field's id — but only your control puts that id on itself.
  `Input`/`Textarea`/`Select`/`Typeahead` do this on their own; a bare native
  element needs `id={useFieldA11y()?.id}` set by hand, or it stays unlabelled.
- The hint is a tooltip, so it doesn't reach touch users and is easy to miss
  visually — it's still `aria-describedby`-able (see "What it renders" above),
  but that's a screen-reader-only safety net, not a substitute for putting
  anything a user must read to fill the field in correctly into the label or a
  validation message instead.
- It renders a `<div>`, not a `<fieldset>`. For a group of controls, use
  `labelTag="legend"` *and* wrap the group in your own `<fieldset>` — a bare
  `<legend>` outside a fieldset carries no grouping semantics (and, unlike
  `<label>`, is never wired to an id — a fieldset names its contents by
  containment).
- `Input`/`Textarea`/`Select`/`Typeahead` read `aria-invalid` from the field
  automatically. A bare native element still needs `aria-invalid={!!ctx.errors?.length}`
  (or `useFieldA11y()?.invalid`) set by hand — the wrapper doesn't render the
  error messages itself; the form does.
