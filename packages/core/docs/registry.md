# Widget Registry

Source: `src/registry.ts`

Library-agnostic widget registry.

Parameterized over the adapter's widget type (`W`). Each adapter creates its
own instance:

```ts
// react/registry.ts
const registry = new WidgetRegistry<ReactWidget>()
```

On dispatch: iterate all registered widgets, ask each tester whether it
matches (returning a numeric rank if so), and render the highest-ranked
match.

## Functions

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/registry.functions.generated.md) -->
<!-- The below content is automatically added from ./generated/registry.functions.generated.md -->
### `matchType`

Build a `Tester` that matches a schema's JSON Schema `type` (e.g. `"string"`, `"boolean"`). Ranks 5 — a type-specific default.

```ts
function matchType(t: string): Tester;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `t` | `string` | Yes | - |  |


### `matchFormat`

Build a `Tester` that matches a schema's `format` keyword (e.g. `"date"`, `"email"`). Ranks 10 — a format-specific default.

```ts
function matchFormat(f: string): Tester;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `f` | `string` | Yes | - |  |


### `matchUiWidget`

Build a `Tester` that matches a field whose UI Schema explicitly sets `ui:widget` to this name. Ranks 20 — high enough to override a type/format default, but tied with every other explicit override (see `Tester`'s rank ladder for what that means for registration order).

```ts
function matchUiWidget(name: string): Tester;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | - |  |


### `matchKeyword`

Build a `Tester` that matches a schema carrying this custom keyword, regardless of its value (e.g. `x-snc-reference`). Ranks 50 — a custom-keyword marker, above every default and explicit `ui:widget`.

```ts
function matchKeyword(k: string): Tester;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `k` | `string` | Yes | - |  |
<!-- The below content is automatically added from ./generated/registry.functions.generated.md -->
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/registry.types.generated.md) -->
<!-- The below content is automatically added from ./generated/registry.types.generated.md -->
### `WidgetRegistry`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `register` | `(entry: WidgetEntry<W>) => void` | Yes | - |  |
| `setFallback` | `(widget: W) => void` | Yes | - |  |
| `dispatch` | `(schema: JSONSchema7, ui?: UIOptions) => W` | Yes | - |  |
| `clear` | `() => void` | Yes | - |  |

### `WidgetEntry`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `tester` | `Tester` | Yes | - |  |
| `widget` | `W` | Yes | - |  |
<!-- The below content is automatically added from ./generated/registry.types.generated.md -->
<!-- MARKDOWN-AUTO-DOCS:END -->
