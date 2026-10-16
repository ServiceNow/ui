# Typeahead

A single-select combobox: type to search, pick from an async list.

```ts
import {
	Typeahead,
	type TypeaheadOption,
} from "@servicenow/nui-react/Typeahead";
```

## When to use

- For a reference field — pick a user, a CI, a group — where the list is too large
  to enumerate.
- For any choice whose options come from a server query rather than a fixed set.

Use [Select](./Select.md) when the options are known and few. The dividing line is
whether the list can be fetched up front: if it can, Select is simpler for
everyone.

## Multi-select isn't supported yet

`Typeahead` and [`useReferenceLookup`](./useReferenceLookup.md) are single-select
only — there's no `multiple` prop or chip/tag UI for picking more than one option.
The transport already carries multi-valued fields (a `glide_list`/`watch_list`
field's `RecordValue.valuesList`), but nothing in this component renders one. If
your schema has a multi-valued reference field, the [reference
widget](./useReferenceLookup.md) will render it as a single-select control against
a value that's actually a list — don't wire it up until multi-select lands.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Typeahead.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Typeahead.example.tsx -->
```tsx
import { Field } from "@servicenow/nui-react/Input";
import {
	Typeahead,
	type TypeaheadOption,
} from "@servicenow/nui-react/Typeahead";
import { useCallback, useEffect, useRef, useState } from "react";

type User = TypeaheadOption & { department: string };

/** Stand-in for a real fetch. */
async function searchUsers(query: string): Promise<User[]> {
	const all: User[] = [
		{ value: "8f2c", label: "Abel Tuter", department: "Network" },
		{ value: "9a1d", label: "Beth Anglin", department: "Service Desk" },
		{ value: "b3e7", label: "Charlie Whitherspoon", department: "Field" },
	];
	const q = query.trim().toLowerCase();
	return q === "" ? [] : all.filter((u) => u.label.toLowerCase().includes(q));
}

export default function Example() {
	const [selected, setSelected] = useState<User | null>(null);
	const [options, setOptions] = useState<User[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Typeahead fires `onSearch` on every keystroke — debouncing is the
	// caller's job, as is discarding a stale response.
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const request = useRef(0);

	const onSearch = useCallback((query: string) => {
		clearTimeout(timer.current);
		timer.current = setTimeout(async () => {
			const id = ++request.current;
			setLoading(true);
			setError(null);
			try {
				const results = await searchUsers(query);
				if (id === request.current) setOptions(results);
			} catch (e) {
				if (id === request.current) setError((e as Error).message);
			} finally {
				if (id === request.current) setLoading(false);
			}
		}, 250);
	}, []);

	useEffect(() => () => clearTimeout(timer.current), []);

	return (
		<Field label="Assigned to" htmlFor="assigned-to">
			<Typeahead<User>
				id="assigned-to"
				name="assigned_to"
				valueLabel={selected?.label ?? ""}
				selectedValue={selected?.value}
				options={options}
				loading={loading}
				error={error}
				onSearch={onSearch}
				onSelect={setSelected}
				onClear={() => setSelected(null)}
				renderOption={(user) => (
					<span>
						{user.label} <small>— {user.department}</small>
					</span>
				)}
			/>
		</Field>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Typeahead.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Typeahead.props.generated.md -->
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `valueLabel` | `string` | No | `""` | Current selection's display label, shown when the user isn't typing. |
| `selectedValue` | `string` | No | - | Currently-selected option value — marked with a check in the list. |
| `options` | `T[]` | Yes | - | Options to show. Map your data to `{ value, label }` (extra fields OK). |
| `onSearch` | `(query: string) => void` | Yes | - | Fired (with debouncing left to the caller) as the query changes. |
| `onSelect` | `(option: T) => void` | Yes | - | Fired when an option is chosen. |
| `onClear` | `() => void` | No | - | Fired when the field is cleared. Omit to hide the clear affordance. |
| `loading` | `boolean` | No | `false` | A fetch is in flight — the list shows a "Searching…" row. |
| `error` | `string` | No | `null` | Message from a failed fetch, shown in place of the options. |
| `placeholder` | `string` | No | `"Search…"` | Placeholder for the search input. |
| `disabled` | `boolean` | No | - | Disable the field. |
| `required` | `boolean` | No | - | Mark the field as required (`aria-required`). |
| `invalid` | `boolean` | No | - | Mark the field as failing validation (`aria-invalid`). Inside a `<NowForm>` field this defaults to whether that field has errors. |
| `promptMessage` | `React.ReactNode` | No | `"Type to search…"` | Shown while the query is empty. |
| `emptyMessage` | `React.ReactNode` | No | `"No matches"` | Shown when a non-empty query yields no options. |
| `renderOption` | `(option: T) => React.ReactNode` | No | - | Custom option row content. Defaults to `option.label`. |
| `maxVisibleOptions` | `number` | No | `10` | Max option rows shown before the list scrolls. |
| `id` | `string` | No | - | `id` of the input. Inside a `<NowForm>` field this defaults to that field's id (so its `<label>` points here); otherwise a generated one. |
| `name` | `string` | No | - | `name` of the input, for form submission. |
| `size` | `InputSize` | No | `"md"` | Height/padding scale, matching `Input`'s. |
| `className` | `string` | No | - | Extra class on the field root. |
| `aria-label` | `string` | No | - | Accessible name for the input, when no visible `<label>` points at it. |
| `aria-describedby` | `string` | No | - | `id`(s) of the text describing the input (hint, error, …). |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Typeahead.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Typeahead.types.generated.md -->
### `TypeaheadOption`

Typeahead — a single-select combobox: a text input that surfaces an asynchronous list of options as the user types, with keyboard navigation. It owns the interaction state (open / highlighted option / whether the user has started typing) and the display swap between the current selection's label and the live search text. Data is the caller's job: feed `options` (plus `loading` / `error`) and react to `onSearch` to fetch them. Built from the design-system primitives — `ds-input` for the field, and a popover surface + rows that mirror the Select component (so the two pickers look identical in both default and DaisyUI modes) — rather than Radix Popover, whose focus-trapping fights the combobox model (focus must stay in the input while the list is open).

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | - | Stored value (e.g. a record sys_id). |
| `label` | `string` | Yes | - | Display label. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## What it owns, and what you own

The component owns the interaction: whether the list is open, which row is
highlighted, and the swap between the selection's label and the live search text.

Everything about data is yours. `onSearch` fires on **every keystroke**, with no
debouncing, and the component doesn't track requests — so you must debounce and
discard stale responses yourself. The example above shows the shape: a timer for
the debounce, a request counter so a slow earlier response can't overwrite a newer
one.

For a Glide reference field, don't write that by hand — use
[`useReferenceLookup`](./useReferenceLookup.md), which does the debouncing,
cancellation, and reference-qualifier evaluation:

```tsx
const { setSearch, options, loading, error } = useReferenceLookup({
	table,
	field: ctx.name,
	sysId,
	schema: ctx.schema,
	formData,
});

<Typeahead
	valueLabel={ctx.displayValue ?? ""}
	selectedValue={String(ctx.value ?? "")}
	options={options}
	loading={loading}
	error={error}
	onSearch={setSearch}
	onSelect={(option) => ctx.setValue(option.value)}
/>;
```

## Value vs. label

The field stores a value (a sys_id) and displays a label. Both are props, and both
come from you:

- `selectedValue` — the stored value. Marks its row with a check.
- `valueLabel` — the label to show when the user isn't typing.

Neither is derived from `options`, because the selected record usually isn't in the
current search results.

## Extra fields on an option

`TypeaheadProps` is generic over the option type, so options can carry more than
`{ value, label }` and `renderOption` can use it:

```tsx
type User = TypeaheadOption & { department: string };

<Typeahead<User>
	options={users}
	renderOption={(user) => (
		<span>
			{user.label} <small>— {user.department}</small>
		</span>
	)}
	onSelect={(user) => console.log(user.department)}
/>;
```

## Accessibility

- The input is `role="combobox"` with `aria-expanded`, `aria-controls`, and
  `aria-activedescendant`, and the panel is `role="listbox"` — so arrow keys,
  Enter, and Escape work as expected.
- It needs a name: [`Field`](./Input.md) with `htmlFor` pointing at `id`, or
  `aria-label`. Inside a `<NowForm>` field this is automatic instead —
  `Typeahead` picks up its `id`/`aria-describedby`/`aria-invalid` from the
  field's own [`FieldWrapper`](./FieldWrapper.md), which is how the
  [reference field](./useReferenceLookup.md) widget above is labelled.
- `promptMessage` and `emptyMessage` are the two states people forget. The
  defaults ("Type to search…" / "No matches") are deliberately different, because
  "no matches" for an empty query is misleading.
- `loading` renders a "Searching…" row inside the listbox, so the wait is
  announced rather than shown as an empty list.
- The panel is portaled to `<body>` and positioned from measured geometry —
  flipping above when there's no room below and capping its height — so it can't be
  clipped or pushed off-screen inside a scrolling form.
