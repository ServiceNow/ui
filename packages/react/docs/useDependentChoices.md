# useDependentChoices

Keeps a dependent choice field's options in sync with its controlling field.

```ts
import { useDependentChoices } from "@servicenow/react-components/hooks/useDependentChoices";
```

```ts
function useDependentChoices(
	options: UseDependentChoicesOptions,
): UseDependentChoicesResult;
```

## When to use

- In a custom choice widget for a field scoped by another — `incident.subcategory`
  under `category` being the canonical pair.

The package's built-in select widget uses this already. Reach for the hook when
you're rendering a choice field yourself.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/useDependentChoices.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/useDependentChoices.example.tsx -->
```tsx
import type { WidgetContext } from "@servicenow/core-components";
import { FieldWrapper } from "@servicenow/react-components/FieldWrapper";
import { useDependentChoices } from "@servicenow/react-components/hooks/useDependentChoices";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@servicenow/react-components/Select";

/**
 * A choice widget that stays in sync with its controlling field — pick a new
 * `category` and this `subcategory` re-fetches the filtered list, clearing
 * itself if the current value is no longer valid.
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
	const value = String(ctx.value ?? "");

	const { options, loading } = useDependentChoices({
		schema: ctx.schema,
		field: ctx.name,
		value,
		table,
		sysId,
		formData,
		onClear: () => ctx.setValue(""),
		// Report the live list so validation checks it, not the load-time one.
		onOptionsChange: ctx.setOptions,
	});

	return (
		<FieldWrapper ctx={ctx}>
			<Select value={value} onValueChange={ctx.setValue} disabled={loading}>
				<SelectTrigger>
					<SelectValue placeholder={loading ? "Loading…" : "Choose one"} />
				</SelectTrigger>
				<SelectContent>
					{options.map((option) => (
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
<!-- MARKDOWN-AUTO-DOCS:END -->

## Options and result

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/useDependentChoices.types.generated.md) -->
<!-- The below content is automatically added from ./generated/useDependentChoices.types.generated.md -->
### `UseDependentChoicesOptions`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7` | Yes | - | The choice field's JSON Schema — source of static options + dependency. |
| `field` | `string` | Yes | - | This field's name. |
| `value` | `string` | Yes | - | This field's current value (to detect when it's been invalidated). |
| `table` | `string` | No | - | Parent record table. When absent (schema mode), the hook is inert. |
| `sysId` | `string` | No | - | Parent record sys_id, for dependency context. |
| `formData` | `Record<string, unknown>` | No | - | Live form values — source of the controlling field's current value. |
| `onClear` | `() => void` | No | - | Clear this field's value. Called when the controlling field changes and the current value is no longer one of the refreshed options. |
| `onOptionsChange` | `(options: Option[]) => void` | No | - | Report the effective option list back to the form (`ctx.setOptions`), so validation checks the live, re-fetched set for a dependent field instead of the schema's load-time static one. No-op for a non-dependent field. |

### `UseDependentChoicesResult`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `Option[]` | Yes | - | Effective options: the refreshed list when dependent, else the schema's. |
| `loading` | `boolean` | Yes | - | True while a dependent refresh is in flight. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## What it does

A dependent choice list ships its initial, already-filtered options in the loaded
schema. Those go stale the moment the controlling field changes. So:

1. The controlling field changes.
2. The hook re-fetches the filtered list from the server.
3. If the field's current value isn't in the new list, it calls `onClear` — matching
   the platform's behaviour, which is to empty a subcategory that no longer belongs
   to the chosen category.

`options` is the effective list: the refreshed one when the field is dependent, the
schema's static one otherwise.

## `onOptionsChange` and validation

Report the live list back to the form with `ctx.setOptions`:

```ts
onOptionsChange: ctx.setOptions;
```

Without it, validation checks the schema's load-time options and rejects a value
that's perfectly valid for the re-fetched list. It's a no-op for a non-dependent
field, so wire it unconditionally.

## When it stays idle

For a non-dependent field, or in schema mode with no `table`, the hook never calls
the server: it returns the schema's static options, `loading` stays `false`, and
`onClear` never fires. One code path covers both dependent and plain choice fields.
