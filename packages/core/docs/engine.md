# Validation Engine

Source: `src/validation/engine.ts`, `src/validation/validate.ts`,
`src/validation/dataTypeRules.ts`, `src/walk.ts`

`ValidationEngine` — the single place that owns form/field validation.

An engine holds an ordered list of `FieldRule`s. A fresh engine seeds the
defaults (mandatory + JSON-Schema constraints); callers insert more via
`use()` — data-type validators, per-field custom rules, etc. The engine runs
them per field, honors rule precedence, and aggregates into a
`ValidationResult`.

This is the swap point: replace the whole engine (implement
`ValidationEngine`) or just individual rules, without touching callers.

Also on this page: `validateFieldValue` (the JSON-Schema constraint check
a custom rule can call directly), `DATA_TYPE_VALIDATORS` (the built-in
per-internal-type validator registry — extend it for a new dictionary
type), and `FieldSpec`/`UISchema` (the field-spec and UI-schema shapes a
`FieldRule` and schema-mode `NowForm` both work with) — small, single-file
exports in the same validation subsystem, gathered here rather than split
across four thin pages.

## Functions

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/engine.functions.generated.md) -->
<!-- The below content is automatically added from ./generated/engine.functions.generated.md -->
### `dataTypeRule`

Built-in data-type validation, keyed by dictionary internal type (see `DATA_TYPE_VALIDATORS`). Seeded by default in every engine.

```ts
function dataTypeRule(): FieldRule;
```

### `customFieldRule`

A consumer's per-field validator (e.g. from `<NowField validate>`). Calling `preventDefault()` marks the outcome authoritative — it discards the built-in rules' errors for that field.

```ts
function customFieldRule(fieldName: string, fn: FieldValidateFn): FieldRule;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `fieldName` | `string` | Yes | - |  |
| `fn` | `FieldValidateFn` | Yes | - |  |


### `createValidationEngine`

Create an engine seeded with the default rules: mandatory, JSON-Schema constraints, and built-in data-type validators.

```ts
function createValidationEngine(): ValidationEngine;
```

### `validateForm`

One-shot convenience: validate a form with a default engine.

```ts
function validateForm(fields: FieldSpec[], data: Record<string, unknown>): Promise<ValidationResult>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `fields` | `FieldSpec[]` | Yes | - |  |
| `data` | `Record<string, unknown>` | Yes | - |  |


### `validateFieldValue`

Check a present value against its JSON-Schema constraints (`type` / `format` / `pattern` / length / bounds / `enum`). Emptiness is handled separately by the mandatory rule. Returns the violation messages, empty when valid.

```ts
function validateFieldValue(field: FieldSpec, value: unknown): string[];
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `field` | `FieldSpec` | Yes | - |  |
| `value` | `unknown` | Yes | - |  |
<!-- The below content is automatically added from ./generated/engine.functions.generated.md -->
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/engine.types.generated.md) -->
<!-- The below content is automatically added from ./generated/engine.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `RuleOutcome` | `{ errors?: string[]; replace?: boolean } \| undefined` | A rule's verdict for a field. `errors` add to the field's messages; `replace: true` discards any errors from earlier rules for that field (used by a custom field rule that fully owns validation). |
| `FieldValidateReturn` | `string \| string[] \| null \| void` | What a `FieldValidateFn` can return: an error message, several, or nothing (valid). |
| `FieldValidateFn` | `(input: { value: unknown; data: Record<string, unknown>; preventDefault: () => void }) => FieldValidateReturn \| Promise<FieldValidateReturn>` | Callback for a per-field custom rule (see `customFieldRule`). |

### `ValidationEngine`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `use` | `(rule: FieldRule) => this` | Yes | - | Insert a rule (runs after existing ones). Returns `this` for chaining. |
| `remove` | `(name: string) => void` | Yes | - | Remove a rule by name. |
| `validateField` | `(ctx: FieldContext) => Promise<string[]>` | Yes | - | Validate one field; returns its error messages (empty when valid). |
| `validateForm` | `(fields: FieldSpec[], data: Record<string, unknown>) => Promise<ValidationResult>` | Yes | - | Validate every field and aggregate into a `ValidationResult`. |

### `FieldContext`

Everything a rule needs to judge one field.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | - |  |
| `schema` | `JSONSchema7` | Yes | - |  |
| `value` | `unknown` | Yes | - |  |
| `data` | `Record<string, unknown>` | Yes | - | All current form values, for cross-field checks. |
| `required` | `boolean` | Yes | - |  |
| `internalType` | `string` | No | - | Dictionary internal type (e.g. "ph_number"), when known. |
| `editable` | `boolean` | Yes | - | False for read-only / disabled / display fields — rules should skip. |

### `FieldRule`

A single validation rule, run against every field.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | - |  |
| `validate` | `(ctx: FieldContext) => { errors?: string[]; replace?: boolean } \| Promise<{ errors?: string[]; replace?: boolean }>` | Yes | - |  |

### `ValidationFormMessage`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `message` | `string` | Yes | - |  |
| `level` | `'error' \| 'info' \| 'warning'` | Yes | - |  |

### `ValidationResult`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `valid` | `boolean` | Yes | - |  |
| `fieldErrors` | `Record<string, string[]>` | Yes | - | Field name → error messages. Only failing fields appear. |
| `formMessages` | `ValidationFormMessage[]` | Yes | - | Aggregate summary messages (mandatory rollup, error rollup). |

### `FieldSpec`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | - | Property name (path key). |
| `schema` | `JSONSchema7` | Yes | - | Per-field JSON Schema (the value under `properties[name]`). |
| `required` | `boolean` | Yes | - | Whether this field is in the parent's `required` array. |
| `ui` | `UIOptions` | No | - | Resolved UI options (looked up from `ui.fields[name]`). |

### `UISchema`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `fields` | `Record<string, UIOptions>` | No | - | Optional per-field hints, keyed by property name. |
<!-- The below content is automatically added from ./generated/engine.types.generated.md -->
<!-- MARKDOWN-AUTO-DOCS:END -->
