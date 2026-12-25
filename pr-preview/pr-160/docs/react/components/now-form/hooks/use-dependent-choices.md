# useDependentChoices (/ui/pr-preview/pr-160/docs/react/components/now-form/hooks/use-dependent-choices)

```ts
import { useDependentChoices } from "@servicenow/ui-react/hooks/useDependentChoices";
```

```ts
function useDependentChoices(
	options: UseDependentChoicesOptions,
): UseDependentChoicesResult;
```

## When to use [#when-to-use]

- In a custom choice widget for a field scoped by another field. The standard pair
  is `incident.subcategory`, scoped by `category`.

The built-in select and radio widgets already call this hook. Use it when you
render a choice field yourself. The same call works for a plain choice field, so
you don't need a separate code path.

## Basic usage [#basic-usage]

```tsx
import {
	FieldWrapper,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
	useDependentChoices,
} from "@servicenow/ui-react";
import type { WidgetContext } from "@servicenow/ui-sdk";

// Radix Select throws on an empty item value.
const NONE = "__none__";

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
	const value = String(ctx.value ?? "");

	const { options, loading } = useDependentChoices({
		schema: ctx.schema,
		field: ctx.name,
		value,
		table,
		sysId,
		formData,
		onClear: () => ctx.setValue(""),
		onOptionsChange: ctx.setOptions,
	});

	return (
		<FieldWrapper ctx={ctx}>
			<Select
				value={value}
				onValueChange={(next) => ctx.setValue(next === NONE ? "" : next)}
				disabled={loading}
			>
				<SelectTrigger>
					<SelectValue placeholder={loading ? "Loading…" : "Choose one"} />
				</SelectTrigger>
				<SelectContent>
					{!ctx.required && <SelectItem value={NONE}>-- None --</SelectItem>}
					{options
						.filter((option) => option.value !== "")
						.map((option) => (
							<SelectItem key={option.value} value={option.value}>
								{option.label}
							</SelectItem>
						))}
				</SelectContent>
			</Select>
		</FieldWrapper>
	);
}
```

## Options and result [#options-and-result]

### `UseDependentChoicesOptions` [#usedependentchoicesoptions]

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7` | Yes | - | The choice field's JSON Schema: static options and the controlling field. |
| `field` | `string` | Yes | - | This field's name. |
| `value` | `string` | Yes | - | This field's current value, checked against each refreshed list. |
| `table` | `string` | No | - | Parent record table. When absent (schema mode), the hook is inert. |
| `sysId` | `string` | No | - | Parent record sys_id, sent with the refresh request. |
| `formData` | `Record<string, unknown>` | No | - | Live form values. The hook reads only the controlling field. |
| `onClear` | `() => void` | No | - | Clear this field's value. Called when the controlling field changes and the current value is no longer one of the refreshed options. |
| `onOptionsChange` | `(options: Option[]) => void` | No | - | Report the effective option list back to the form (`ctx.setOptions`), so validation checks the live, re-fetched set for a dependent field instead of the schema's load-time static one. Never called for a non-dependent field. |

### `UseDependentChoicesResult` [#usedependentchoicesresult]

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `Option[]` | Yes | - | Effective options: the refreshed list when dependent, else the schema's. |
| `loading` | `boolean` | Yes | - | True while a dependent refresh is in flight. |

## What it does [#what-it-does]

A field is dependent when its schema has an `x-snc-dependent: { field }`
extension that names the controlling field. The loaded schema already carries the
initial, server-filtered options. The hook keeps them current:

1. On mount, the hook records the controlling value from `formData` and makes no
   request.
2. When the controlling value changes (compared as a string), `loading` turns
   `true` and the hook calls `fetchChoiceData` at once, with no debounce. The
   request sends only `{ [controllingField]: value }` as `serializedChanges`.
3. On success, `options` becomes the fetched list. If `value` is non-empty and not
   in that list, the hook calls `onClear`. This matches the platform, which empties
   a subcategory that no longer belongs to the chosen category.
4. On failure, `options` falls back to the schema's static list. The hook exposes
   no error and doesn't call `onClear`.
5. `loading` returns to `false` when the latest request settles.

A change to `sysId`, `value` or `onClear` alone doesn't refetch. A change to
`table`, `field` or the instance re-runs the check. The hook fetches only if
the controlling value differs from the last one it saw.

The hook follows the nearest [NowInstanceProvider](/ui/pr-preview/pr-160/docs/react/components/now-instance-provider). A provider reaches the hook only when both come from one barrel, because the `/hooks/*` subpath bundles its own context. See [Import paths](/ui/pr-preview/pr-160/docs/react/import-paths).

## Stale responses [#stale-responses]

The hook numbers each request and drops any success or error from a request that
a newer one superseded. It doesn't abort the superseded request. The clear-if-invalid
check reads the latest `value` and `onClear`, not the ones from when the request
started.

## `onOptionsChange` and validation [#onoptionschange-and-validation]

Report the live list back to the form with `ctx.setOptions`:

```ts
onOptionsChange: ctx.setOptions,
```

If you omit `onOptionsChange`, validation checks the schema's load-time options
and rejects a value that is valid for the re-fetched list. The hook calls
`onOptionsChange` for a dependent field only, so wire it unconditionally. The
callback runs after mount and whenever `options` or its own identity changes.
`ctx.setOptions` from [NowForm](/ui/pr-preview/pr-160/docs/react/components/now-form) is stable; if you pass your own
function, memoize it.

## When it stays idle [#when-it-stays-idle]

For a non-dependent field, or in schema mode (no `table`), the hook never calls
the server. It returns the schema's static options, `loading` stays `false`, and
`onClear` never fires. In schema mode a dependent field still reports its static
options through `onOptionsChange`.