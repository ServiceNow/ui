# useReferenceLookup

Debounced typeahead search over a reference field.

A reference field stores another record's `sys_id`. The hook holds the query text, calls the core
`lookupReferences` GraphQL lookup, and returns `ReferenceOption[]` plus loading and
error state. It renders nothing.

```ts
import { useReferenceLookup } from "@servicenow/ui-react/hooks/useReferenceLookup";
```

```ts
function useReferenceLookup(
	options: UseReferenceLookupOptions,
): UseReferenceLookupResult;
```

## When to use

- To power a [Typeahead](./Typeahead.md) over a reference field in a custom widget
  or a picker outside a form.
- When you need debouncing, stale-response handling and reference-qualifier
  context without writing them yourself.

The built-in reference widget already calls this hook, so a
[NowForm](./NowForm.md) in table mode needs no extra wiring. The hook is
single-select only: it doesn't support a multi-valued field (`glide_list`,
`watch_list`). See
[Typeahead's note on multi-select](./Typeahead.md#caveats).

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/useReferenceLookup.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/useReferenceLookup.example.tsx -->
```tsx
import {
	FieldWrapper,
	Typeahead,
	useReferenceLookup,
} from "@servicenow/ui-react";
import type { WidgetContext } from "@servicenow/ui-sdk";
import { useState } from "react";

/**
 * A reference-field widget. The hook debounces the query, ignores responses
 * from superseded requests, and evaluates the field's reference qualifier
 * against the form's unsaved edits, so a "Department" lookup narrows to the
 * company picked a moment ago, without saving first.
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

	// `ctx.displayValue` isn't refreshed on a pick, so track the label locally.
	const [picked, setPicked] = useState({
		value: String(ctx.value ?? ""),
		label: ctx.displayValue ?? "",
	});

	return (
		<FieldWrapper ctx={ctx}>
			<Typeahead
				valueLabel={picked.label}
				selectedValue={picked.value}
				options={options}
				loading={loading}
				error={error}
				onSearch={setSearch}
				onSelect={(option) => {
					setPicked({ value: option.value, label: option.label });
					ctx.setValue(option.value);
				}}
				onClear={() => {
					setPicked({ value: "", label: "" });
					ctx.setValue("");
				}}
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
| `schema` | `JSONSchema7` | Yes | - | The reference field's JSON Schema. Its `x-snc-reference` extension supplies the display column and any pre-applied query. A new object identity triggers a refetch. |
| `formData` | `Record<string, unknown>` | No | - | The form's live field values. Sent to the server as `serializedChanges` so the field's reference qualifier is evaluated against unsaved edits. For example, a department lookup reflects a company picked moments ago, without saving the record first. Compared by serialized value, so a new object with the same values doesn't refetch. |
| `debounceMs` | `number` | No | - | Debounce window in ms. Defaults to 250. |
| `limit` | `number` | No | - | Max rows to fetch. When unset, the server request uses 25. |

### `UseReferenceLookupResult`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `search` | `string` | Yes | - | The current query text, untrimmed. Starts as `""`. |
| `setSearch` | `(value: string) => void` | Yes | - | Set the query. A blank (whitespace-only) value clears `options` without a request. |
| `options` | `ReferenceOption[]` | Yes | - | Matches from the latest settled request. `[]` while idle, after an error, or once the query is blank (a request already in flight can still refill it). |
| `loading` | `boolean` | Yes | - | True from a non-blank `setSearch` (debounce window included) until the latest request settles. |
| `error` | `string \| null` | Yes | - | The latest request's error message, or `null`. Cleared by a successful request or a blank query. |
<!-- MARKDOWN-AUTO-DOCS:END -->

`options` is `ReferenceOption[]`: `{ value, label, fields }`. `value` is the
record's `sys_id`. `label` is its display value. `fields` holds any secondary
columns the platform returned (`Record<string, string>`). The shape matches what
[Typeahead](./Typeahead.md) takes, so pass it through unchanged.

## Request lifecycle

Every change to `search` or to a request input runs the same sequence:

1. If `table` is absent or `search.trim()` is `""`, the hook sets `options` to
   `[]`, `loading` to `false` and `error` to `null`, and makes no request.
2. Otherwise `loading` turns `true` at once, before the debounce window starts.
3. After `debounceMs` (default 250 ms) with no further change, the hook calls
   `lookupReferences` with the trimmed query. A change inside the window restarts
   the timer. The hook sends only the last value.
4. On success, `options` gets the result and `error` becomes `null`.
5. On rejection, `options` becomes `[]` and `error` gets the `Error.message` (or
   `String(reason)` for a non-`Error`).
6. `loading` returns to `false` when the latest request settles.

The previous `options` stay visible while a newer request is pending.

## Refetch triggers

These inputs restart the lifecycle when they change:

| Input | Compared by |
| --- | --- |
| `search` (via `setSearch`) | value |
| `table`, `field`, `sysId`, `limit`, `debounceMs` | value |
| `formData` | serialized value, so a new object with the same values doesn't refetch |
| `schema` | object identity: memoize it, or every render restarts the debounce |
| instance (from [NowInstanceProvider](./NowInstanceProvider.md)) | provider value, stable across re-renders |

A provider reaches the hook only when both come from one barrel, because the `/hooks/*` subpath bundles its own context. See [Import paths](./README.md#import-paths).

## Stale responses

The hook numbers each request and drops any success or error from a request that
a newer one superseded. It doesn't abort the superseded request, and the network
call still completes. On unmount, the hook clears any pending timer, so no request
starts after unmount.

## Reference qualifiers and `formData`

A reference qualifier is the server-side filter that limits which records a
reference field may point to. The hook sends `formData` to the server as
`serializedChanges`. The qualifier can then use the user's unsaved values. A
Department lookup can narrow to the Company the user picked a moment ago, without
saving the record.

If you omit `formData`, the hook sends `serializedChanges` as `"{}"`, and no unsaved
edits reach the server. The hook leaves `null` and `undefined` values out of
`serializedChanges` and sends an empty string as-is, so a cleared field reads as empty.

## Search semantics

The hook trims the query and sends it as-is. It doesn't strip or escape `*`.
Wildcard handling, such as a leading `*` for a "contains" search, is server
behavior. Pass the user's text through unchanged to keep it available.

## When it stays idle

If `table` is absent (schema mode, a form with no Glide table behind it), the hook
never calls the server. `options` stays `[]`, `loading` stays `false`, and a
Typeahead using it shows no matches. Treat that as the expected result, not an error.

## Tuning

`debounceMs` defaults to 250 ms. If you omit `limit`, the server request uses 25
rows. Raise `debounceMs` to run the qualifier fewer times while the user types. Keep
`limit` near the default of 25, because a
typeahead narrows a choice rather than browsing a table.

## Caveats

- Clearing the query doesn't invalidate a request already in flight. If
  `setSearch("")` runs after the request starts but before it settles, the late
  response still fills `options` while `search` is `""`. If your UI shows
  `options` whenever they're non-empty, also check `search.trim() !== ""`.
- `WidgetContext` doesn't carry the form's `table`, `sysId` or live data. A custom
  widget you pass through `widgetMap` must get them from your own state, for
  example by closing over them when you build the map.
