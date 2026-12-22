# FieldWrapper

`FieldWrapper` is the label-and-layout wrapper a form widget renders its control inside.

It renders a `<div class="ds-form__field">` with the field's label, required marker and hint,
then your control. With `labelTag="legend"`, it renders a `<fieldset>` and a `<legend>`.

Import it from the same entry as the `NowForm` it renders under, so the label stays
wired to the field (see [Import paths](./ImportPaths.md)).

## When to use

- Inside a custom [widget](./widgets.md), so the field gets the form's label,
  required marker, hint tooltip and layout classes.
- Inside a [`NowField`](./NowField.md) `render` function, for the same reason.

`FieldWrapper` needs a `WidgetContext`, which only a widget or `render` function
receives. Outside a form, use a plain `<label>` with your control.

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
// while the tooltip is closed). `Input` reads that same wiring on its own:
// `id`/`aria-describedby`/`aria-invalid`. So this widget doesn't set them.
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
| `ctx` | `WidgetContext` | Yes | - | Supplies the label, hint and required state. |
| `modifier` | `string` | No | - | Adds the class `ds-form__field--{modifier}`. |
| `hideLabel` | `boolean` | No | - | Omit the label. Pass this when the widget renders its own label. |
| `labelTag` | `'label' \| 'legend'` | No | `"label"` | `"legend"` renders a `<fieldset>` wrapper with a `<legend>`, for a group of controls. |
| `children` | `React.ReactNode` | Yes | - | The field's control. |
<!-- MARKDOWN-AUTO-DOCS:END -->

`FieldWrapper` takes no `className`, `ref` or rest props. To add a class or HTML
attribute to the wrapper `<div>`, put it in the field's UI options (see
[Extra HTML attributes](#extra-html-attributes)).

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/FieldWrapper.types.generated.md) -->
<!-- The below content is automatically added from ./generated/FieldWrapper.types.generated.md -->
### `FieldA11y`

A field's id/describedby/invalid state, published by `<NowForm>` around each field (and by `Field`) so `Input`/`Textarea`/`Select`/`Typeahead` can wire their own `id`/`aria-describedby`/`aria-invalid` without every widget author threading `ctx.errors` through by hand. `FieldWrapper` and `Field` add `labelId`, which `RadioGroup` and `ToggleGroup` read for `aria-labelledby`. An explicit prop on the control always wins over what this reports.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `id` | `string` | Yes | - | Target of the field's `<label htmlFor>`, and the control's own `id`. |
| `hintId` | `string \| undefined` | Yes | - | `id` of the field's hint text, when it has one — always in the DOM (not just while the tooltip is open) so it stays describable. |
| `describedBy` | `string \| undefined` | Yes | - | Space-separated ids of the hint/error text describing this field. Feed straight to `aria-describedby`. |
| `invalid` | `boolean` | Yes | - | Whether this field currently has validation errors. |
| `labelId` | `string` | No | - | `id` of the field's visible label, for a group or composite control's `aria-labelledby`. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## What it renders

Inside a `<NowForm>` field, with a hint and a validation error, the field renders
this DOM. NowForm owns the outer group and the error list; `FieldWrapper` owns the
`ds-form__field` `<div>`:

```html
<div class="ds-form__field-group">
	<div class="ds-form__field" data-field="assigned_to">
		<label id="«id»-label" class="ds-form__label ds-form__label--required" for="«id»">
			Assigned to<span class="ds-form__required-marker" aria-hidden="true"> *</span>
		</label>
		<span id="«id»-hint" style="«visually hidden»">Who works the incident.</span>
		<!-- your control; Input/Textarea/Select/Typeahead set id="«id»" -->
	</div>
	<div id="«id»-error" class="ds-form__field-errors" data-field-error="assigned_to" role="alert">
		<p class="ds-form__field-error"><svg aria-hidden="true">…</svg>Required.</p>
	</div>
</div>
```

`«id»` comes from React `useId()` in NowForm's field renderer, so it is unique per
field and stable across re-renders.

| Part | Renders when |
| --- | --- |
| `<label>` (or `<legend>`) | `hideLabel` is not set. Text is `labelOf(ctx)`. |
| `for="«id»"` on the label | `labelTag` is `"label"` and the field is inside a `<NowForm>`. A standalone render has no `for`. |
| `id="«id»-label"` on the label or legend | The field is inside a `<NowForm>`. `useFieldA11y()` returns it as `labelId`. |
| `<fieldset>` in place of the `<div>` | `labelTag` is `"legend"`. |
| `ds-form__label--required` class and the `*` marker | `ctx.required` is `true` and the field is editable: not `ui:readonly`, schema `readOnly`, `ui:disabled` or display mode. |
| Hint tooltip around the whole `<div>` | `hintOf(ctx)` is non-empty. It opens on hover after 300 ms. |
| Visually hidden hint `<span id="«id»-hint">` | `hintOf(ctx)` is non-empty and the field is inside a `<NowForm>`. It stays in the DOM while the tooltip is closed. |
| `ds-form__field--{modifier}` class | `modifier` is set. |
| Error list | Never: NowForm renders it after the wrapper when `ctx.errors` is non-empty. |

## Extra HTML attributes

`FieldWrapper` spreads every UI option key that doesn't start with `ui:` onto the
wrapper `<div>`. A `class` or `className` key joins the wrapper's class list
instead. The spread comes after `data-field`, so a `data-field` key in UI options
replaces it.

```ts
ui={{ fields: { caller: { className: "wide", "data-testid": "caller" } } }}
// → <div class="ds-form__field wide" data-field="caller" data-testid="caller">
```

## Widgets that own their labels

If the control renders its own label text, pass `hideLabel`. The hint
tooltip and hidden hint span still render.

```tsx
<FieldWrapper ctx={ctx} hideLabel>
	<Checkbox label={labelOf(ctx)} /* … */ />
</FieldWrapper>
```

## Group and composite controls

A `<label for>` names one labelable element, such as an `<input>`. It can't name a
group. For a group control, such as radio buttons, pass `labelTag="legend"`.
`FieldWrapper` then renders a `<fieldset className="ds-form__field">` with the
`<legend>` as its first child, and the legend names the group:

```tsx
<FieldWrapper ctx={ctx} labelTag="legend">
	<RadioGroup value={String(ctx.value ?? "")} onValueChange={ctx.setValue}>
		<RadioGroupItem value="1" label="Floor 1" />
		<RadioGroupItem value="2" label="Floor 2" />
	</RadioGroup>
</FieldWrapper>
```

`RadioGroup` and `ToggleGroup` also set `aria-labelledby` to the label's id and
`aria-describedby` to the field's hint and error ids. They do this with either
`labelTag`. An `aria-label` or `aria-labelledby` that you pass wins.

For a composite control that you build yourself, such as a date picker made of
several inputs in a `role="group"` element, set
`aria-labelledby={useFieldA11y()?.labelId}` on the group element.

## Also exported

These come from `@servicenow/ui-react/FieldWrapper`. Of these, the root entry
re-exports only `useFieldA11y`, plus the `FieldA11y` type.

| Export | Signature | Use |
| --- | --- | --- |
| `useFieldA11y` | `() => FieldA11y \| null` | The nearest field's `{ id, hintId, describedBy, invalid, labelId }`, or `null` outside one. Use it for a control that isn't `Input`, `Textarea`, `Select` or `Typeahead`. |
| `withHintTooltip` | `(hint: ReactNode, element: ReactElement) => ReactElement` | Wraps `element` in the hint tooltip (300 ms delay). Returns `element` unchanged when `hint` is falsy. For widgets that render their own wrapper. |
| `extraHtmlAttrs` | `(ui: UIOptions \| undefined) => { extraClass, attrs }` | Splits UI options the way `FieldWrapper` does: `extraClass` from `class`/`className`, `attrs` from the other non-`ui:` keys. |
| `FieldA11yContext` | React context of `FieldA11y \| null` | The context `useFieldA11y` reads. NowForm provides it. |

## Accessibility

- `FieldWrapper` points the label's `for` at the field's id, but only the control
  can carry that id. `Input`, `Textarea`, `Select` and `Typeahead` set it
  themselves. A bare native element needs `id={useFieldA11y()?.id}`, or it stays
  unlabeled.
- A bare native element also needs `aria-describedby={useFieldA11y()?.describedBy}`
  and `aria-invalid={useFieldA11y()?.invalid}`. `describedBy` lists the hint id and
  the error id when each exists.
- The `*` marker is `aria-hidden`, and the wrapper sets no `aria-required`. If assistive technology must
  announce it, set `required` or `aria-required` on the control.
- The hint is a hover tooltip, so touch users don't see it. The hidden span keeps
  it available to screen readers. Put anything a user must read to fill the field
  correctly in the label or a validation message.
- A `<label for>` can't name a group. Use `labelTag="legend"` or
  `useFieldA11y()?.labelId` for groups. See
  [Group and composite controls](#group-and-composite-controls).

## Caveats

- In the published build, each subpath entry bundles its own copy of
  `FieldA11yContext`. `FieldWrapper` from `@servicenow/ui-react/FieldWrapper`,
  rendered in a `NowForm` from `@servicenow/ui-react/NowForm`, reads `null`: the
  label gets no `for` and the hint span doesn't render. The same applies to
  `Input` and the other controls. Import `NowForm`, `FieldWrapper` and the controls
  from one entry, such as `@servicenow/ui-react`.
