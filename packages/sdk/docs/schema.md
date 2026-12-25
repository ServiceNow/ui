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


### `inputTextOf`

The text a text input shows: the server's `displayValue` when the schema marks the field read-only, such as a `glide_list` showing names instead of sys_ids, otherwise the value. A `ui:readonly` field, such as every field while a save runs, keeps showing its value.

```ts
function inputTextOf(ctx: WidgetContext): string;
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

Copy of `schema` with its option list replaced by `options` (as `oneOf`). Clears `enum`/`enumNames` so the new `oneOf` wins deterministically.

```ts
function withOptions(schema: JSONSchema7, options: Option[]): JSONSchema7;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7` | Yes | - |  |
| `options` | `Option[]` | Yes | - |  |


### `hasOptions`

True when the schema is a choice field (`oneOf` or `enum`), also when its list is empty — see `optionsOf`.

```ts
function hasOptions(schema: JSONSchema7): boolean;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7` | Yes | - |  |


### `widgetKindOf`

Pick the built-in widget kind for a field, checked in this order: 1. `x-snc-internal-type` of `user_image` → `image` 2. `x-snc-reference` keyword → `reference` 3. explicit `ui:widget` — `password` / `textarea` (string fields), `radio` (fields with options) 4. a string longer than 255 characters with no `ui:widget` → `textarea` 5. string `format` — `date`, `date-time`, `time`, `email`, `uri`/`url` 6. `type: "boolean"` → `boolean` (even with an `enum`) 7. options (`enum`/`oneOf`) → `select`; then `type` — `number`/`integer`, `string` 8. otherwise `fallback`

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
| `WidgetKind` | `'image' \| 'reference' \| 'password' \| 'textarea' \| 'radio' \| 'date' \| 'datetime' \| 'time' \| 'email' \| 'url' \| 'boolean' \| 'number' \| 'select' \| 'string' \| 'fallback'` | A built-in widget kind, as returned by `widgetKindOf`. |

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
| `setValue` | `(value: unknown, displayValue?: string) => void` | Yes | - | Called by the widget when the user changes the value. Pass the new value's label as `displayValue`, for example a picked record's name. |
| `displayValue` | `string` | No | - | The label of the current value: the one passed to `setValue`, else the server's display value while the value is the one the server sent. |
| `required` | `boolean` | No | - | True if this field is required at the schema level. |
| `errors` | `string[]` | No | - | Validation errors for this field (from the last submit attempt). Widgets pass `!!errors?.length` as `invalid` to their control so it reflects the error state; the form renders the messages beneath. |
| `table` | `string` | No | - | The form's Glide table, in table mode only. |
| `sysId` | `string` | No | - | The form's record sys_id, in table mode only. |
| `formData` | `Record<string, unknown>` | No | - | The form's current values, including unsaved edits. |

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

Also accepts 'query' \| 'ignoreRefQual' \| 'referenceKey' \| 'overrideReferenceTable' \| 'orderByDisplayColumn' of `FetchReferenceDataOptions`.

### `FieldLike`

The `ui`/`schema` subset of `WidgetContext` that the readOnly / disabled / display-mode checks below actually read. Widened from `WidgetContext` so non-widget callers (e.g. `FieldSpec` from `walk.ts`, which has no `value`/`setValue`) can reuse these checks directly instead of re-deriving them.

Also accepts 'ui' \| 'schema' of `WidgetContext`.

### `Option`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | - |  |
| `label` | `string` | Yes | - |  |
<!-- The below content is automatically added from ./generated/schema.types.generated.md -->
<!-- MARKDOWN-AUTO-DOCS:END -->
