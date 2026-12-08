# Schema Helpers

Source: `src/schema.ts`, `src/context.ts`, `src/widget-kind.ts`, `src/glide/reference.ts`
(schema-reading half)

Library-agnostic schema helpers. Pure functions over `WidgetContext` /
schema — no DOM, no React, no network calls.

Adapters (react/, future vue/, etc.) all use these to read label / hint /
placeholder / readOnly / disabled / option-list info consistently — every
function here takes the `WidgetContext`/`UIOptions` types (below, under
Types) as its subject. `widgetKindOf` picks the built-in widget kind an
adapter renders for a field.

Also here: `getReferenceTarget`/`getReferenceExtension`/`getDependentField`
read a field's `x-snc-reference`/`x-snc-dependent` schema extensions —
pure lookups, unlike `lookupReferences` (the actual network search, on
[Form API](./form-api.md)) which they scope.

## Functions

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/schema.functions.generated.md) -->
<!-- The below content is automatically added from ./generated/schema.functions.generated.md -->
### `getDependentField`

The name of the field this one depends on, or null when it's independent. Reads the `x-snc-dependent` extension; a consumer can watch the named field and refresh this field's options (choices / reference matches) when it changes.

```ts
function getDependentField(schema: JSONSchema7): string \| null;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7` | Yes | - |  |


### `getReferenceExtension`

Read the raw `x-snc-reference` extension, or null if absent/malformed.

```ts
function getReferenceExtension(schema: JSONSchema7): ReferenceExtension \| null;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7` | Yes | - |  |


### `getReferenceTarget`

The field's reference target. Returns null when the schema isn't a reference field. `displayField` defaults to `name`.

```ts
function getReferenceTarget(schema: JSONSchema7): ReferenceTarget \| null;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7` | Yes | - |  |


### `getReferenceQueryParams`

Build the query/filter params for a lookup, seeded from the schema's reference extension (its display field + any pre-applied query) and merged with caller `overrides`. The server still applies the field's own reference qualifier from (table, field) unless `ignoreRefQual` is set.

```ts
function getReferenceQueryParams(schema: JSONSchema7, overrides?: ReferenceQueryParams): ReferenceQueryParams;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7` | Yes | - |  |
| `overrides` | `ReferenceQueryParams` | No | `{}` |  |


### `labelOf`

The field's label: `ui:title`, falling back to the schema's `title`, then the field name.

```ts
function labelOf(ctx: WidgetContext): string;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `ctx` | `WidgetContext` | Yes | - |  |


### `hintOf`

The field's supporting hint text: `ui:description`, falling back to the schema's `description`. `undefined` when neither is set.

```ts
function hintOf(ctx: WidgetContext): string \| undefined;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `ctx` | `WidgetContext` | Yes | - |  |


### `placeholderOf`

The field's placeholder text (`ui:placeholder`), when set.

```ts
function placeholderOf(ctx: WidgetContext): string \| undefined;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `ctx` | `WidgetContext` | Yes | - |  |


### `isReadOnly`

True when the field is read-only: `ui:readonly`, or the schema's own `readOnly`.

```ts
function isReadOnly(ctx: FieldLike): boolean;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `ctx` | `FieldLike` | Yes | - |  |


### `isDisabled`

True when the field is disabled (`ui:disabled`).

```ts
function isDisabled(ctx: FieldLike): boolean;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `ctx` | `FieldLike` | Yes | - |  |


### `isEditable`

True when the field accepts user edits — i.e. neither read-only nor disabled. The single source of truth for "can the user change this?"; every adapter (react/, ink/, …) routes focus/interaction through this rather than re-deriving `!isReadOnly && !isDisabled` per widget.

```ts
function isEditable(ctx: WidgetContext): boolean;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `ctx` | `WidgetContext` | Yes | - |  |


### `isInvalid`

True when the field has validation errors from the last submit attempt. The single source of truth for the invalid/`aria-invalid` state; every widget routes its control's `invalid` prop through this rather than re-deriving `!!ctx.errors?.length` itself.

```ts
function isInvalid(ctx: WidgetContext): boolean;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `ctx` | `WidgetContext` | Yes | - |  |


### `isDisplayMode`

True when the field should render as plain label/value text instead of an interactive (or read-only) control. Driven by `ui:displaymode === "display"`.

```ts
function isDisplayMode(ctx: FieldLike): boolean;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `ctx` | `FieldLike` | Yes | - |  |


### `displayStringOf`

The human-facing string for a field's current value, for read-only / display rendering. Prefers a server-supplied `displayValue` (reference labels, choice captions), then formats common primitives. Returns "" for empty values so the caller can decide how to render a blank (e.g. an em dash).

```ts
function displayStringOf(ctx: WidgetContext): string;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `ctx` | `WidgetContext` | Yes | - |  |


### `optionsOf`

Resolve a select/radio option list from either `oneOf: [{const, title}]` or `enum + enumNames`. Returns [] for non-enum schemas.

```ts
function optionsOf(schema: JSONSchema7): Option[];
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7` | Yes | - |  |


### `withOptions`

Copy of `schema` with its option list replaced by `options` (as `oneOf`). Used to validate a dependent-choice field against its current, live-fetched options instead of the load-time static list `optionsOf` would otherwise read. Clears `enum`/`enumNames` so the new `oneOf` wins deterministically.

```ts
function withOptions(schema: JSONSchema7, options: Option[]): JSONSchema7;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7` | Yes | - |  |
| `options` | `Option[]` | Yes | - |  |


### `hasOptions`

True when the schema has an option list to render (`oneOf` or `enum`) — see `optionsOf`.

```ts
function hasOptions(schema: JSONSchema7): boolean;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7` | Yes | - |  |


### `extraHtmlAttrs`

Split a field's UI options into what an HTML adapter puts on the field's wrapper element: every non-`ui:` key becomes an attribute, except `class` / `className`, which is returned as `extraClass` to merge with the adapter's own class.

```ts
function extraHtmlAttrs(ui: UIOptions \| undefined): { extraClass: string \| undefined; attrs: Record<string, unknown> };
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `ui` | `UIOptions \| undefined` | Yes | - |  |


### `valueString`

A stored value as display text: `""` for `null`/`undefined`, else `String(value)`.

```ts
function valueString(value: unknown): string;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `unknown` | Yes | - |  |


### `toBoolean`

Whether a boolean field's value is checked: `true` or the platform's `"true"` string.

```ts
function toBoolean(value: unknown): boolean;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `unknown` | Yes | - |  |


### `schemaValueOf`

Map a chosen option value back to the schema's own `enum`/`oneOf` value. `optionsOf` stringifies option values; this restores their type, so a numeric or boolean choice stores a number or boolean. A value the schema doesn't list (e.g. a live-fetched dependent choice) passes through as the string it is.

```ts
function schemaValueOf(schema: JSONSchema7, value: string): unknown;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7` | Yes | - |  |
| `value` | `string` | Yes | - |  |


### `parseNumberInput`

Parse what the user typed into a number field. Empty input is `undefined`. An `integer` schema parses with `parseInt`, anything else with `parseFloat`; input that doesn't parse is `undefined` — or, with `keepPartial`, the raw text.

```ts
function parseNumberInput(raw: string, schema?: JSONSchema7, options?: ParseNumberOptions): unknown;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `raw` | `string` | Yes | - |  |
| `schema` | `JSONSchema7` | No | - |  |
| `options` | `ParseNumberOptions` | No | `{}` |  |


### `numberConstraints`

A number field's input constraints from its schema: `step` from `multipleOf` (`"1"` for an integer, else `"any"`), and `minimum`/`maximum`.

```ts
function numberConstraints(schema: JSONSchema7): { step: string; min: number \| undefined; max: number \| undefined };
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7` | Yes | - |  |


### `toDateTimeLocal`

A platform date-time (`2026-08-18 11:00:00`) in the `T`-separated form a `datetime-local` input expects. Empty for no value.

```ts
function toDateTimeLocal(value: unknown): string;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `unknown` | Yes | - |  |


### `optionIndexOf`

The index of the option matching a stored value (compared as strings, the way `optionsOf` stores option values), or `-1`.

```ts
function optionIndexOf(options: readonly { value: string }[], value: unknown): number;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `readonly { value: string }[]` | Yes | - |  |
| `value` | `unknown` | Yes | - |  |


### `widgetKindOf`

Pick the built-in widget kind for a field, checked in this order: 1. `x-snc-reference` keyword → `reference` 2. explicit `ui:widget` — `password` / `textarea` (string fields), `radio` (fields with options) 3. a string longer than 255 characters with no `ui:widget` → `textarea` 4. string `format` — `date`, `date-time`, `email`, `uri`/`url` 5. `type: "boolean"` → `boolean` (even with an `enum`) 6. options (`enum`/`oneOf`) → `select`; then `type` — `number`/`integer`, `string` 7. otherwise `fallback`

```ts
function widgetKindOf(schema: JSONSchema7, ui?: UIOptions): WidgetKind;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7` | Yes | - |  |
| `ui` | `UIOptions` | No | - |  |
<!-- The below content is automatically added from ./generated/schema.functions.generated.md -->
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/schema.types.generated.md) -->
<!-- The below content is automatically added from ./generated/schema.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `WidgetKind` | `'reference' \| 'password' \| 'textarea' \| 'radio' \| 'date' \| 'datetime' \| 'email' \| 'url' \| 'boolean' \| 'number' \| 'select' \| 'string' \| 'fallback'` | A built-in widget kind, as returned by `widgetKindOf`. |

### `UIOptions`

Subset of a UI Schema element that applies to a single Control.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `ui:widget` | `string` | No | - |  |
| `ui:title` | `string` | No | - |  |
| `ui:description` | `string` | No | - |  |
| `ui:placeholder` | `string` | No | - |  |
| `ui:readonly` | `boolean` | No | - |  |
| `ui:disabled` | `boolean` | No | - |  |
| `ui:displaymode` | `'edit' \| 'display'` | No | - | Render mode for the field. `"display"` renders the value as plain, selectable label/value text (no input chrome) — distinct from `"ui:readonly"`, which keeps the field's control affordance but blocks edits. Defaults to `"edit"`. |
| `ui:help` | `string` | No | - |  |
| `ui:options` | `Record<string, unknown>` | No | - |  |

### `WidgetContext`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | - | Field name (the JSON Schema property key). |
| `schema` | `JSONSchema7` | Yes | - | The JSON Schema for this single property. |
| `ui` | `UIOptions` | No | - | Optional UI Schema entry for this property. |
| `value` | `unknown` | Yes | - | Current value of this field (may be undefined). |
| `setValue` | `(value: unknown) => void` | Yes | - | Called by the widget when the user changes the value. |
| `displayValue` | `string` | No | - | For reference fields and other cases where the server returned a separate "display" string distinct from the raw value. |
| `required` | `boolean` | No | - | True if this field is required at the schema level. |
| `errors` | `string[]` | No | - | Validation errors for this field (from the last submit attempt). Widgets pass `!!errors?.length` as `invalid` to their control so it reflects the error state; the form renders the messages beneath. |
| `setOptions` | `(options: Option[]) => void` | No | - | Report this field's current live option list (e.g. after a dependent choice field re-fetches on its controlling field changing), so validation checks the live list instead of the schema's load-time one. Only meaningful for choice-type widgets; omitted elsewhere. |

### `DependentExtension`

Shape of the `x-snc-dependent` extension on a dependent field's schema.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `field` | `string` | Yes | - | Controlling field whose value scopes this field's options. |
| `table` | `string` | No | - | For dependent choices, the table the choice list is sourced from. |

### `ReferenceExtension`

Shape of the `x-snc-reference` extension on a field's JSON Schema.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | No | - |  |
| `displayField` | `string` | No | - |  |
| `query` | `string` | No | - | Optional pre-applied encoded query / reference qualifier. |

### `ReferenceTarget`

Where a reference field points and what column it displays.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - | Target table (e.g. `sys_user`). |
| `displayField` | `string` | Yes | - | Field used as the display value (e.g. `name`). |

### `ReferenceQueryParams`

Query/filter params that scope a reference lookup.

Also accepts 'query' \| 'ignoreRefQual' \| 'referenceKey' \| 'overrideReferenceTable' \| 'orderByDisplayColumn' of `ReferenceDataVariables`.

### `FieldLike`

The `ui`/`schema` subset of `WidgetContext` that the readOnly / disabled / display-mode checks below actually read. Widened from `WidgetContext` so non-widget callers (e.g. `FieldSpec` from `walk.ts`, which has no `value`/`setValue`) can reuse these checks directly instead of re-deriving them.

Also accepts 'ui' \| 'schema' of `WidgetContext`.

### `Option`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | - |  |
| `label` | `string` | Yes | - |  |

### `ParseNumberOptions`

Options for `parseNumberInput`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `keepPartial` | `boolean` | No | - | Keep text that isn't a finished number (`-`, `.`, `1e`) as the raw string instead of dropping it. For a free-text input with no native number handling, where the stored value is also what the user sees. Defaults to `false`. |
<!-- The below content is automatically added from ./generated/schema.types.generated.md -->
<!-- MARKDOWN-AUTO-DOCS:END -->
