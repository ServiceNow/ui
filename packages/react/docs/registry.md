# Widget registry

How a JSON Schema field decides which React component renders it.

```ts
import {
	clearWidgets,
	dispatchWidget,
	registerWidget,
	setFallbackWidget,
} from "@servicenow/react-components/registry";
import { registerDefaultWidgets } from "@servicenow/react-components/widgets";
```

## When to use

- To render a field type the built-in widgets don't cover.
- To replace a built-in widget across every form in the app.

For a one-off override on a single field, use
[`NowField`](./NowField.md)'s `render` prop instead — registering a
widget changes every form.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/registry.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/registry.example.tsx -->
```tsx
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
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## API

```ts
function registerWidget(entry: WidgetEntry<ReactWidget>): void;
function setFallbackWidget(widget: ReactWidget): void;
function dispatchWidget(schema: JSONSchema7, ui?: UIOptions): ReactWidget;
function clearWidgets(): void;
function registerDefaultWidgets(): void;
```

A `ReactWidget` is just `(ctx: WidgetContext) => ReactNode` — deliberately not a
React component, so a small widget can be an inline function with no ceremony.

A `WidgetEntry` is `{ tester, widget }`. The tester decides whether the widget
applies and how strongly.

## How dispatch works

For each field, every registered tester runs against the field's schema and UI
options. Each returns a rank (a positive number) or a falsy value. Highest rank
wins; ties go to the most recently registered. With no match at all, the fallback
widget renders.

The built-in ranks:

| Rank | What claims it |
| --- | --- |
| 1 | Generic default — any string. |
| 5 | Type-specific default — boolean, integer. |
| 10 | Format-specific default — date, email. |
| 20 | An explicit `ui:widget` — textarea, radio. |
| 50 | A custom schema keyword — `x-snc-reference`. |
| 100 | Consumer overrides. |

So return **100** from your tester when you mean "this wins". The `matchUiWidget`
helper is convenient but ranks 20, the same as the built-in `ui:widget` widgets —
fine for a new widget name, not enough to displace an existing one.

## Tester helpers

`@servicenow/core-components` exports the matchers the built-ins use, each returning
a `Tester`:

```ts
matchType("boolean"); // rank 5
matchFormat("date"); // rank 10
matchUiWidget("textarea"); // rank 20
matchKeyword("x-snc-reference"); // rank 50
```

Write the function yourself when you need a different rank or a compound condition.

## Registration is global and additive

The registry is a single module-level instance, and `registerWidget` appends. Two
consequences:

- Register at module scope, once, before any form renders. Registering inside a
  component body re-registers on every render.
- `registerDefaultWidgets()` is called for you when you import the package entry.
  Calling it again does no harm but appends duplicates — use `clearWidgets()` first
  if you want a pristine catalog.

## Writing a widget

Render inside [`FieldWrapper`](./FieldWrapper.md) so the field inherits the form's
label (wired to your control via `id`/`htmlFor`), required marker, hint tooltip,
and layout hooks:

```tsx
widget: (ctx) => (
	<FieldWrapper ctx={ctx}>
		<Input
			value={String(ctx.value ?? "")}
			readOnly={isReadOnly(ctx)}
			onChange={(event) => ctx.setValue(event.target.value)}
		/>
	</FieldWrapper>
)
```

`Input` (like `Textarea`/`Select`/`Typeahead`) picks up its `id`/
`aria-describedby`/`aria-invalid` from the field on its own — no need to reflect
`ctx.errors` by hand. A widget built from a bare native element instead needs
`useFieldA11y()`; see [`FieldWrapper`](./FieldWrapper.md#also-exported).

`WidgetContext` gives you `name`, `schema`, `ui`, `value`, `setValue`,
`displayValue`, `required`, `errors`, and `setOptions`. The helpers in
`@servicenow/core-components` — `labelOf`, `hintOf`, `optionsOf`, `isReadOnly`,
`isDisabled`, `isDisplayMode`, `placeholderOf` — read the schema and UI options so
you don't have to know their precedence rules.
