# useReferenceLookup (/ui/pr-preview/pr-173/docs/react/components/now-form/hooks/use-reference-lookup)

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

## When to use [#when-to-use]

- To power a [Typeahead](/ui/pr-preview/pr-173/docs/react/components/typeahead) over a reference field in a custom widget
  or a picker outside a form.
- When you need debouncing, stale-response handling and reference-qualifier
  context without writing them yourself.

The built-in reference widget already calls this hook, so a
[NowForm](/ui/pr-preview/pr-173/docs/react/components/now-form) in table mode needs no extra wiring. The hook is
single-select only: it doesn't support a multi-valued field (`glide_list`,
`watch_list`). See
[Typeahead's note on multi-select](/ui/pr-preview/pr-173/docs/react/components/typeahead#caveats).

## Basic usage [#basic-usage]

```tsx
import {
	FieldWrapper,
	Typeahead,
	useReferenceLookup,
} from "@servicenow/ui-react";
import type { WidgetContext } from "@servicenow/ui-sdk";
import { useState } from "react";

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

	// `ctx.displayValue` doesn't change on a pick, so keep the label here.
	const value = String(ctx.value ?? "");
	const [picked, setPicked] = useState({
		value,
		label: ctx.displayValue ?? "",
	});
	if (picked.value !== value)
		setPicked({ value, label: ctx.displayValue || value });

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

## Options and result [#options-and-result]

### `UseReferenceLookupOptions` [#usereferencelookupoptions]

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | No | - | Parent record table. When absent, the hook is inert. |
| `field` | `string` | Yes | - | Reference field name on that table. |
| `sysId` | `string` | No | - | Parent record sys_id, for reference-qualifier context. |
| `schema` | `JSONSchema7` | Yes | - | The reference field's JSON Schema. Memoize it: a new object refetches. |
| `formData` | `Record<string, unknown>` | No | - | The form's live values, so the reference qualifier sees unsaved edits. Compared by value, so a new object with the same values doesn't refetch. |
| `debounceMs` | `number` | No | - | Debounce window in ms. Defaults to 250. |
| `limit` | `number` | No | - | Max rows to fetch. When unset, the server request uses 25. |

### `UseReferenceLookupResult` [#usereferencelookupresult]

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `search` | `string` | Yes | - | The current query text. |
| `setSearch` | `(value: string) => void` | Yes | - | Set the query. A blank value clears `options` without a request. |
| `options` | `ReferenceOption[]` | Yes | - | Matches from the latest settled request. |
| `loading` | `boolean` | Yes | - | True from a non-blank `setSearch` until the latest request settles. |
| `error` | `string \| null` | Yes | - | The latest request's error message, or `null`. |

`options` is `ReferenceOption[]`: `{ value, label, fields }`. `value` is the
record's `sys_id`. `label` is its display value. `fields` holds any secondary
columns the platform returned (`Record<string, string>`). The shape matches what
[Typeahead](/ui/pr-preview/pr-173/docs/react/components/typeahead) takes, so pass it through unchanged.

## Request lifecycle [#request-lifecycle]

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

## Refetch triggers [#refetch-triggers]

These inputs restart the lifecycle when they change:

| Input | Compared by |
| --- | --- |
| `search` (via `setSearch`) | value |
| `table`, `field`, `sysId`, `limit`, `debounceMs` | value |
| `formData` | serialized value, so a new object with the same values doesn't refetch |
| `schema` | object identity: memoize it, or every render restarts the debounce |
| instance (from [NowInstanceProvider](/ui/pr-preview/pr-173/docs/react/components/now-instance-provider)) | provider value, stable across re-renders |

A provider reaches the hook only when both come from one barrel, because the `/hooks/*` subpath bundles its own context. See [Import paths](/ui/pr-preview/pr-173/docs/react/import-paths).

## Stale responses [#stale-responses]

The hook numbers each request and drops any success or error from a request that
a newer one superseded. It doesn't abort the superseded request, and the network
call still completes. On unmount, the hook clears any pending timer, so no request
starts after unmount.

## Reference qualifiers and `formData` [#reference-qualifiers-and-formdata]

A reference qualifier is the server-side filter that limits which records a
reference field may point to. The hook sends `formData` to the server as
`serializedChanges`. The qualifier can then use the user's unsaved values. A
Department lookup can narrow to the Company the user picked a moment ago, without
saving the record.

If you omit `formData`, the hook sends `serializedChanges` as `"{}"`, and no unsaved
edits reach the server. The hook leaves `null` and `undefined` values out of
`serializedChanges` and sends an empty string as-is, so a cleared field reads as empty.

## Search semantics [#search-semantics]

The hook trims the query and sends it as-is. It doesn't strip or escape `*`.
Wildcard handling, such as a leading `*` for a "contains" search, is server
behavior. Pass the user's text through unchanged to keep it available.

## When it stays idle [#when-it-stays-idle]

If `table` is absent (schema mode, a form with no Glide table behind it), the hook
never calls the server. `options` stays `[]`, `loading` stays `false`, and a
Typeahead using it shows no matches. Treat that as the expected result, not an error.

## Tuning [#tuning]

`debounceMs` defaults to 250 ms. If you omit `limit`, the server request uses 25
rows. Raise `debounceMs` to run the qualifier fewer times while the user types. Keep
`limit` near the default of 25, because a
typeahead narrows a choice rather than browsing a table.

## Caveats [#caveats]

- Clearing the query doesn't invalidate a request already in flight. If
  `setSearch("")` runs after the request starts but before it settles, the late
  response still fills `options` while `search` is `""`. If your UI shows
  `options` whenever they're non-empty, also check `search.trim() !== ""`.
- `WidgetContext` doesn't carry the form's `table`, `sysId` or live data. A custom
  widget you pass through `widgetMap` must get them from your own state, for
  example by closing over them when you build the map.