# Widgets (/ui/pr-preview/pr-329/docs/react/components/now-form/widgets)

```ts
import type { ReactWidget } from "@servicenow/ui-react";
```

## When to use [#when-to-use]

- To render a field type or `ui:widget` name the built-in widgets don't cover.
- To replace a built-in widget for every field of one `format` or `type` on a form.

For a one-off override on a single field, use [`NowField`](/ui/pr-preview/pr-329/docs/react/components/now-form/now-field)'s
`render` prop instead.

## Basic usage [#basic-usage]

Pass custom widgets to `<NowForm>` through `widgetMap`:

<ComponentPreview playground="widgets">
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
</ComponentPreview>

`widgetMap` is a `Record<string, ReactWidget>` scoped to the `<NowForm>` it's
passed to. To use the same widgets on every form, define the map once at module
scope and pass it to each `<NowForm>`.

## How a field picks its widget [#how-a-field-picks-its-widget]

NowForm checks these in order and uses the first match:

| Step | Condition | Renders |
| --- | --- | --- |
| 1 | `<NowField render>` is set | `render(ctx)` |
| 2 | `ui:displaymode` is `"display"` (`mode="display"` on the form sets it on every field without its own), except an `image` field, which goes on to the next rows | `ReadOnlyValue` inside `FieldWrapper`, with `displayStringOf(ctx)` |
| 3 | The field has a `ui:widget` (from `ui` or `<NowField widget>`) and `widgetMap` has that key | that `widgetMap` entry |
| 4 | The field has no `ui:widget`, and `widgetMap` has its string `format`, or else its string `type` | that `widgetMap` entry |
| 5 | Otherwise | the built-in widget from `widgetKindOf(schema, ui)` |

Tie-breaking rules for steps 3 and 4:

- A field with a `ui:widget` looks up only that name. It never falls back to its
  `format` or `type` key, even when the name is missing from `widgetMap`.
- `format` wins over `type`. A `date-time` string field matches a `"date-time"`
  entry before a `"string"` entry.
- Keys match schema and UI strings, not built-in kind names. To replace the
  date-time picker, use the key `"date-time"` (the `format`), not `"datetime"`.
- A `"string"` entry also captures string fields that would otherwise get the
  reference, select or textarea widget. Reference fields are `type: "string"`.
- Only own keys match, so a name such as `toString` doesn't resolve to an
  `Object.prototype` member.

## Built-in widgets [#built-in-widgets]

`widgetKindOf` from `@servicenow/ui-sdk` picks the built-in kind in this order:

| Order | Schema / UI | Kind |
| --- | --- | --- |
| 1 | `x-snc-internal-type: "user_image"` | `image` |
| 2 | `x-snc-reference` keyword | `reference` |
| 3 | `ui:widget: "password"` or `"textarea"` on a string; `ui:widget: "radio"` on a field with options | `password` / `textarea` / `radio` |
| 4 | string with `maxLength > 255` and no `ui:widget` | `textarea` |
| 5 | string `format` of `date`, `date-time`, `time`, `email`, `uri` or `url` | `date` / `datetime` / `time` / `email` / `url` |
| 6 | `type: "boolean"`, even with an `enum` | `boolean` |
| 7 | non-empty `enum` or `oneOf` | `select` |
| 8 | `type: "number"` or `"integer"`; then `type: "string"` | `number` / `string` |
| 9 | anything else, including a missing or array `type` | `fallback` |

Any other `ui:widget` value has no built-in meaning. It still turns off rule 4,
so a long string with `ui:widget: "custom"` and no `widgetMap` entry renders as
`string`.

## Writing a widget [#writing-a-widget]

Render inside [`FieldWrapper`](/ui/pr-preview/pr-329/docs/react/components/now-form/field-wrapper) so the field gets the form's
label, required marker and hint:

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

`Input`, `Textarea`, `Select` and `Typeahead` read the field's `id`,
`aria-describedby` and `aria-invalid` from NowForm on their own. A widget built
from a bare native element needs `useFieldA11y()`; see
[FieldWrapper](/ui/pr-preview/pr-329/docs/react/components/now-form/field-wrapper#also-exported). NowForm renders the field's
error messages below the widget, so a widget doesn't render `ctx.errors` itself.

## Widgets that use hooks [#widgets-that-use-hooks]

If a widget needs hooks, return an element of your own component:
`(ctx) => <RatingField ctx={ctx} />`. The built-in reference, select and radio
widgets do this. NowForm calls a widget as a plain function inside its own field
component, so hooks called in the widget body belong to that component. When the field switches path, for
example when the form's `mode` becomes `"display"`, React throws
`Rendered fewer hooks than expected`.

```tsx
const rating: ReactWidget = (ctx) => <RatingField ctx={ctx} />;

function RatingField({ ctx }: { ctx: WidgetContext }) {
	const [hover, setHover] = useState<number | null>(null);
	/* … */
}
```

## The `WidgetContext` contract [#the-widgetcontext-contract]

| Field | Type | Meaning |
| --- | --- | --- |
| `name` | `string` | The field name (the JSON Schema property key). |
| `schema` | `JSONSchema7` | The field's own schema. |
| `ui` | `UIOptions \| undefined` | The field's UI options after `<NowField>` overrides and form `mode` defaults. |
| `value` | `unknown` | The current value. |
| `setValue` | `(value: unknown, displayValue?: string) => void` | Report a new value to the form. Pass the value's label as `displayValue`, such as a picked record's name. |
| `displayValue` | `string \| undefined` | The label of the current value: the label from the last `setValue`, else the server's display value while the value is unchanged. |
| `required` | `boolean \| undefined` | Whether the schema marks the field required. |
| `errors` | `string[] \| undefined` | Validation errors from the last submit; `undefined` when there are none. |
| `table` | `string \| undefined` | The form's Glide table, in table mode only. |
| `sysId` | `string \| undefined` | The form's record `sys_id`, in table mode only. |
| `formData` | `Record<string, unknown> \| undefined` | The form's current values, including unsaved edits. |

To build a reference widget, pass `table`, `sysId` and `formData` to
[useReferenceLookup](/ui/pr-preview/pr-329/docs/react/components/now-form/hooks/use-reference-lookup).

## Schema helpers [#schema-helpers]

These helpers from `@servicenow/ui-sdk` read a field's schema and UI options in
the same precedence the built-in widgets use. The `@servicenow/ui-react` entry
re-exports all of them except `isInvalid`.

| Helper | Returns |
| --- | --- |
| `labelOf(ctx)` | `ui:title`, else the schema's `title`, else the field name. |
| `hintOf(ctx)` | `ui:description`, else the schema's `description`, else `undefined`. |
| `placeholderOf(ctx)` | `ui:placeholder`, or `undefined`. |
| `isReadOnly(ctx)` | `true` for `ui:readonly` or the schema's own `readOnly`. |
| `isDisabled(ctx)` | `true` for `ui:disabled`. |
| `isEditable(ctx)` | `true` when the field is neither read-only nor disabled. |
| `isInvalid(ctx)` | `true` when `ctx.errors` is non-empty. |
| `isDisplayMode(ctx)` | `true` when `ui:displaymode` is `"display"`. |
| `displayStringOf(ctx)` | `displayValue` when set; else `"Yes"`/`"No"` for booleans, a comma-joined array, or `String(value)`; `""` when empty. |
| `optionsOf(schema)` | `Option[]` from `oneOf: [{ const, title }]` or `enum` (+ `enumNames`); `[]` otherwise. |
| `hasOptions(schema)` | `true` when `enum` or `oneOf` is a non-empty array. |
| `resolveInstanceUrl(path, config)` | `path` resolved against the instance `baseUrl`; absolute paths pass through. |

## Caveats [#caveats]

- In the published build, each subpath entry bundles its own copy of the field
  context. A widget that imports `Input` or `FieldWrapper` from a subpath entry,
  used in a `NowForm` from another entry, loses its label wiring and hint id.
  Import the form and its widgets' building blocks from one entry, such as
  `@servicenow/ui-react`.