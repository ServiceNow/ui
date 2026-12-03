# useReferenceLookup

Debounced typeahead search for a reference field.

```ts
import { useReferenceLookup } from "@servicenow/ui-react/hooks/useReferenceLookup";
```

```ts
function useReferenceLookup(
	options: UseReferenceLookupOptions,
): UseReferenceLookupResult;
```

## When to use

- To power a [Typeahead](./Typeahead.md) over a reference field.
- Any time you'd otherwise hand-roll debouncing, stale-response handling, and
  reference-qualifier handling. (In-flight requests aren't cancelled; responses from
  superseded requests are ignored.)

The package's built-in reference widget uses this, so a schema-driven form already
has it. Reach for the hook when you're writing a custom widget or a picker outside a
form.

Single-select only, for now: this hook and the reference widget built on it don't
support a multi-valued field (`glide_list`/`watch_list`) — see
[Typeahead's note on multi-select](./Typeahead.md#multi-select-isnt-supported-yet).

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/useReferenceLookup.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/useReferenceLookup.example.tsx -->
```tsx
import { FieldWrapper } from "@servicenow/ui-react/FieldWrapper";
import { useReferenceLookup } from "@servicenow/ui-react/hooks/useReferenceLookup";
import { Typeahead } from "@servicenow/ui-react/Typeahead";
import type { WidgetContext } from "@servicenow/ui-sdk";

/**
 * A reference-field widget. The hook debounces the query, cancels in-flight
 * requests, and evaluates the field's reference qualifier against the form's
 * unsaved edits — so a "Department" lookup narrows to the company picked a
 * moment ago, without saving first.
 */
export default function Example({
	ctx,
	table,
	sysId,
	formData,
}: {
	ctx: WidgetContext;
	table: string;
	sysId: string;
	formData: Record<string, unknown>;
}) {
	const { setSearch, options, loading, error } = useReferenceLookup({
		table,
		field: ctx.name,
		sysId,
		schema: ctx.schema,
		formData,
	});

	return (
		<FieldWrapper ctx={ctx}>
			<Typeahead
				valueLabel={ctx.displayValue ?? ""}
				selectedValue={String(ctx.value ?? "")}
				options={options}
				loading={loading}
				error={error}
				onSearch={setSearch}
				onSelect={(option) => ctx.setValue(option.value)}
				onClear={() => ctx.setValue("")}
			/>
		</FieldWrapper>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Options and result

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/useReferenceLookup.types.generated.md) -->
<!-- The below content is automatically added from ./generated/useReferenceLookup.types.generated.md -->
### `UseReferenceLookupOptions`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | No | - | Parent record table. When absent, the hook is inert. |
| `field` | `string` | Yes | - | Reference field name on that table. |
| `sysId` | `string` | No | - | Parent record sys_id, for reference-qualifier context. |
| `schema` | `JSONSchema7` | Yes | - | Field JSON Schema — source of target table + query params. |
| `formData` | `Record<string, unknown>` | No | - | The form's live field values. Sent to the server as `serializedChanges` so the field's reference qualifier is evaluated against unsaved edits — e.g. a department lookup reflects a company picked moments ago, without saving the record first. |
| `debounceMs` | `number` | No | - | Debounce window in ms. Defaults to 250. |
| `limit` | `number` | No | - | Max rows to fetch. Defaults to 25. |

### `UseReferenceLookupResult`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `search` | `string` | Yes | - |  |
| `setSearch` | `(value: string) => void` | Yes | - |  |
| `options` | `ReferenceOption[]` | Yes | - |  |
| `loading` | `boolean` | Yes | - |  |
| `error` | `string \| null` | Yes | - |  |
<!-- MARKDOWN-AUTO-DOCS:END -->

`options` is a `ReferenceOption[]` — `{ value, label, fields }` — which is already
the shape [Typeahead](./Typeahead.md) wants, so it passes straight through. `fields`
carries any secondary columns the platform surfaced, for a richer `renderOption`.

## Why `formData` matters

The form's live values are sent to the server as `serializedChanges`, so the
field's reference qualifier is evaluated against **unsaved** edits. A Department
lookup narrows to the Company picked a moment ago, without saving the record first.

Leave `formData` out and qualifiers are evaluated against the record as stored —
which produces a list that looks wrong to anyone mid-edit.

## Search semantics

The typed query goes to the server verbatim, so ServiceNow's wildcard rules apply:
a leading `*` makes it a "contains" search (`*abel` matches "Abel" anywhere in the
value). Don't pre-process the string — you'd be taking that away from the user.

## When it stays idle

Without `table` — schema mode, no Glide backing — the hook never calls the server and
returns no options. The typeahead still renders; it just finds nothing. That's the
intended behaviour for a BYO-schema form, not a failure state to guard against.

## Tuning

`debounceMs` defaults to 250 and `limit` to 25. The defaults suit a reference
picker; raise the debounce for an expensive query, and keep the limit small — a
typeahead is for narrowing, not for browsing.
