# Widgets

How a JSON Schema field decides which React component renders it, and how to
plug in your own.

## When to use

- To render a field type the built-in widgets don't cover.
- To replace a built-in widget for every field of a type or format on a form.

For a one-off override on a single field, use
[`NowField`](./NowField.md)'s `render` prop instead.

## Basic usage

Pass custom widgets to `<NowForm>` through `widgetMap`:

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/widgets.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/widgets.example.tsx -->
```tsx
import {
	FieldWrapper,
	NowForm,
	type ReactWidget,
	ToggleGroup,
	ToggleGroupItem,
} from "@servicenow/ui-react";
import { optionsOf } from "@servicenow/ui-sdk";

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
```
<!-- MARKDOWN-AUTO-DOCS:END -->

A `ReactWidget` is just `(ctx: WidgetContext) => ReactNode` — deliberately not a
React component, so a small widget can be an inline function with no ceremony.

## How a field picks its widget

1. `<NowField render>`, when set.
2. A `widgetMap` entry. A field with a `ui:widget` (or `<NowField widget>`) looks
   up that name only; any other field looks up its `format`, then its `type`.
3. The built-in widget, checked in this order:

| Order | Schema / UI | Widget |
| --- | --- | --- |
| 1 | `x-snc-reference` keyword | reference |
| 2 | `ui:widget` of `password` / `textarea` (strings), `radio` (with options) | password / textarea / radio |
| 3 | string with `maxLength > 255` and no `ui:widget` | textarea |
| 4 | string `format` of `date`, `date-time`, `email`, `uri`/`url` | date / datetime / email / url |
| 5 | `type` of `boolean` (even with an `enum`) | boolean |
| 6 | `enum` or `oneOf` | select |
| 7 | `type` of `number`/`integer`, `string` | number / string |
| 8 | anything else | fallback |

`widgetMap` is scoped to the form it's passed to. To use the same widgets on every
form, define the map once and pass it to each `<NowForm>`.

## Writing a widget

Render inside [`FieldWrapper`](./FieldWrapper.md) so the field inherits the form's
label (wired to your control via `id`/`htmlFor`), required marker, hint tooltip,
and layout hooks:

```tsx
const myText: ReactWidget = (ctx) => (
	<FieldWrapper ctx={ctx}>
		<Input
			value={String(ctx.value ?? "")}
			readOnly={isReadOnly(ctx)}
			onChange={(event) => ctx.setValue(event.target.value)}
		/>
	</FieldWrapper>
);
```

`Input` (like `Textarea`/`Select`/`Typeahead`) picks up its `id`/
`aria-describedby`/`aria-invalid` from the field on its own — no need to reflect
`ctx.errors` by hand. A widget built from a bare native element instead needs
`useFieldA11y()`; see [`FieldWrapper`](./FieldWrapper.md#also-exported).

`WidgetContext` gives you `name`, `schema`, `ui`, `value`, `setValue`,
`displayValue`, `required`, `errors`, and `setOptions`. These helpers from
`@servicenow/ui-sdk` (also re-exported from the `@servicenow/ui-react` entry)
read the schema and UI options so you don't have to know their precedence rules:

| Helper | Returns |
| --- | --- |
| `labelOf(ctx)` | The label: `ui:title`, falling back to the schema's `title`, then the field name. |
| `hintOf(ctx)` | The hint text: `ui:description`, falling back to the schema's `description`. |
| `placeholderOf(ctx)` | The placeholder text (`ui:placeholder`), when set. |
| `isReadOnly(ctx)` | True for `ui:readonly` or the schema's own `readOnly`. |
| `isDisabled(ctx)` | True for `ui:disabled`. |
| `isEditable(ctx)` | True when the field is neither read-only nor disabled. |
| `isDisplayMode(ctx)` | True when `ui:displaymode` is `"display"` — render plain label/value text. |
| `displayStringOf(ctx)` | The human-facing value string, preferring a server `displayValue`; `""` when empty. |
| `optionsOf(schema)` | The option list from `oneOf: [{const, title}]` or `enum` + `enumNames`; `[]` otherwise. |
| `hasOptions(schema)` | True when the schema has an option list (`oneOf` or `enum`). |
| `resolveInstanceUrl(path, config)` | `path` resolved against the instance `baseUrl`; absolute paths pass through. |
