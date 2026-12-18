# Typeahead

A single-select combobox for server-side lists: the user types, and you supply the matching options.

It renders an `<input role="combobox">` and a `role="listbox"` panel.

## When to use

- A reference field (a user, a CI, a group) where the list is too large to load up front.
- Any single choice whose options come from a server query.

Use [Select](./Select.md) when the options are few and can be fetched up front. For a Glide reference field, use [`useReferenceLookup`](./useReferenceLookup.md) to supply the options. Typeahead picks one option only; see Caveats for multi-valued fields.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Typeahead.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Typeahead.example.tsx -->
```tsx
import { Field } from "@servicenow/ui-react/Input";
import {
	Typeahead,
	type TypeaheadOption,
} from "@servicenow/ui-react/Typeahead";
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
| `selectedValue` | `string` | No | - | Value of the selected option. Its row gets a check icon (visual only). |
| `options` | `T[]` | Yes | - | Options to show. Map your data to `{ value, label }` (extra fields OK). |
| `onSearch` | `(query: string) => void` | Yes | - | Called synchronously on every input change with the raw text, and with `""` when the clear button is used. No debounce or minimum length: you debounce and drop stale responses. |
| `onSelect` | `(option: T) => void` | Yes | - | Called when an option is chosen (click or `Enter`). The panel then closes. |
| `onClear` | `() => void` | No | - | Called when the clear button is clicked. Omit to hide the clear button. |
| `loading` | `boolean` | No | `false` | A fetch is in flight. The panel shows a "Searching…" row and hides `options` and `error`. |
| `error` | `string` | No | `null` | Message from a failed fetch, shown in place of `options`. `loading` takes priority. |
| `placeholder` | `string` | No | `"Search…"` | Placeholder for the search input. |
| `disabled` | `boolean` | No | - | Disable the input and hide the clear button. |
| `required` | `boolean` | No | - | Mark the field as required (`aria-required`). |
| `invalid` | `boolean` | No | - | Mark the field as failing validation (`aria-invalid`). Inside a `<NowForm>` field this defaults to whether that field has errors. |
| `promptMessage` | `React.ReactNode` | No | `"Type to search…"` | Shown while the query is empty. |
| `emptyMessage` | `React.ReactNode` | No | `"No matches"` | Shown when a non-empty query yields no options. |
| `renderOption` | `(option: T) => React.ReactNode` | No | - | Custom option row content. Defaults to `option.label`. |
| `maxVisibleOptions` | `number` | No | `10` | Max option rows shown before the list scrolls. The cap uses the measured height of the first option row. |
| `id` | `string` | No | - | `id` of the input. Inside a `<NowForm>` field this defaults to that field's id (so its `<label>` points here); otherwise a generated one. |
| `name` | `string` | No | - | `name` of the text input. Its value is the displayed label, not `selectedValue`. |
| `size` | `InputSize` | No | `"md"` | Height/padding scale, matching `Input`'s. |
| `className` | `string` | No | - | Extra class on the field root. |
| `aria-label` | `string` | No | - | Accessible name for the input, when no visible `<label>` points at it. |
| `aria-describedby` | `string` | No | - | `id`(s) of the text describing the input (hint, error, etc.). |
<!-- MARKDOWN-AUTO-DOCS:END -->

Notes on props:

- `className` goes on the root `<div class="ds-typeahead">`. The input and the portaled panel get no extra class.
- `name` goes on the text `<input>`, and that input's value is the label text, not `selectedValue`. A native form submit sends the label. Read the selection from `onSelect`.
- `id`, `aria-describedby` and `invalid` fall back to the surrounding `<NowForm>` field when you omit them.
- There is no `ref`, no rest-prop spread, and no `onFocus`/`onBlur`/`onKeyDown` pass-through.

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Typeahead.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Typeahead.types.generated.md -->
### `TypeaheadOption`

Typeahead: a single-select combobox. A text input surfaces an asynchronous list of options as the user types, with keyboard navigation. It owns the interaction state (open / highlighted option / whether the user has started typing) and the display swap between the current selection's label and the live search text. Data is the caller's job: feed `options` (plus `loading` / `error`) and react to `onSearch` to fetch them. Built from the design-system primitives: `ds-input` for the field, and a popover surface + rows that mirror the Select component (so the two pickers look identical), rather than Radix Popover, whose focus-trapping fights the combobox model (focus must stay in the input while the list is open). The panel is a Radix `DismissableLayer`, so inside a modal `Dialog` it stays clickable and Escape closes only the list, not the dialog.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | - | Stored value (e.g. a record sys_id). |
| `label` | `string` | Yes | - | Display label. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Async search contract

`onSearch(query)` is the only data hook. The component adds no debounce, no minimum query length, and no request tracking.

| Event | `onSearch` call |
| --- | --- |
| Each input change (typing, paste, delete) | `onSearch(text)`, synchronously, with the raw text (not trimmed). |
| The clear button | `onSearch("")`, after `onClear()`. |
| Focus, open, `onSelect`, Escape | Not called. |

Because of this, you own three things:

- **Debounce.** Delay the fetch yourself. The example above waits 250 ms.
- **Stale responses.** Typeahead never cancels or ignores a late response. If an older request resolves after a newer one, its options replace the newer ones unless you drop it. The example does this with a request counter.
- **Minimum length.** To skip short queries, return early in `onSearch` and clear `options`.

Typeahead renders one of four bodies in the panel, in this priority order:

| Condition | Panel body |
| --- | --- |
| `loading` is `true` | A `Searching…` row. Any `options` are hidden while loading. |
| `error` is a non-empty string | The error text. Any `options` are hidden. |
| `options.length > 0` | One `role="option"` row per option, keyed by `option.value`. |
| Otherwise | `promptMessage` if the internal search text is empty or whitespace, else `emptyMessage`. That text stays empty until the user types, so a field showing `valueLabel` still gets the prompt. |

`loading` wins over `error`. Clear `error` when you start a new request, or it shows as soon as `loading` ends.

`@servicenow/ui-react` ships [`useReferenceLookup`](./useReferenceLookup.md) for Glide reference fields. It debounces, drops stale responses, and evaluates reference qualifiers, so you don't write the code above by hand:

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

## Value, label and input text

Typeahead is controlled for the selection and keeps its own state for the typed text.

- `selectedValue` is the stored value. The option whose `value` equals it gets a check icon. The check is visual only; the row's `aria-selected` tracks the highlighted row.
- `valueLabel` is the text shown while the user hasn't typed. It defaults to `""`.
- Neither is derived from `options`, because the selected record is usually not in the current results.

The input shows `valueLabel` until the user types. Focusing the input selects its text, so the next keystroke starts a fresh search instead of appending. After the first change, the input shows the typed text until the user selects an option, clears the field, or moves focus out of the input. Leaving the input without a choice drops the typed text and shows `valueLabel` again. Switching to another window keeps the typed text.

Selecting an option calls `onSelect(option)`, closes the panel, and resets the typed text. The input then shows `valueLabel`. Update `valueLabel` and `selectedValue` in `onSelect`, or the old label returns.

`onClear` is optional. If you omit it, the clear button never renders. The button shows when the field isn't `disabled` and there is something to clear. After the user types, that means the typed text is non-empty. Before then, it means `valueLabel` is non-empty. It calls `onClear()`, drops the typed text, calls `onSearch("")`, moves focus back to the input, and closes the panel.

## Panel position and height

The panel is portaled to `<body>` with `position: fixed`. It flips above the input when it doesn't fit below and there is more room above. It shifts horizontally to stay in the viewport.

The panel measures its position and height when it opens, when the list's size changes, and on window scroll and resize.

`maxVisibleOptions` caps the list at that many option rows, using the measured height of the first row. While the panel shows a `Searching…` row or a message, there is no row cap. Only the available space limits the list height.

## Extra fields on an option

`Typeahead` is generic over the option type, so options can carry more than `{ value, label }` and `renderOption` can read them:

```tsx
type User = TypeaheadOption & { department: string };

<Typeahead<User>
	options={users}
	renderOption={(user) => (
		<span>
			{user.label} <small>({user.department})</small>
		</span>
	)}
	onSelect={(user) => console.log(user.department)}
	/* … */
/>;
```

`option.value` must be unique within `options`, because it is the React key.

## Accessibility

The input is `role="combobox"` with `aria-autocomplete="list"`, `aria-expanded`, and `aria-controls` pointing at the `role="listbox"` panel. While the panel is open and a row is highlighted, `aria-activedescendant` points at that row. Focus never leaves the input.

Keyboard, all from the input:

| Key | Behavior |
| --- | --- |
| Focus (click or Tab in) | Opens the panel and selects the input text. |
| `ArrowDown` | Opens the panel if closed, then highlights the next row. It stops at the last row (no wrap). |
| `ArrowUp` | Highlights the previous row. It stops at the first row, and from "none" it highlights the first. It doesn't open a closed panel. |
| `Enter` | If the panel is open and a row is highlighted, selects it and closes the panel. Otherwise it does nothing itself and doesn't call `preventDefault`, so inside a `<form>` the browser's implicit submit still runs. |
| `Escape` | Closes the panel if open. It does not clear the typed text. Inside a `Dialog`, it closes only the panel; the next `Escape` closes the dialog. |

`Home`, `End`, `PageUp`, `PageDown`, and type-ahead-by-letter are not handled. Hovering a row highlights it. When `options` changes, the highlight stays on the same option, or clears if that option is gone. Rows select on `mousedown`, so the input keeps focus. A click anywhere else in the panel, such as a status row, also leaves focus and the typed text alone.

The consumer supplies:

- **A name.** Use [`Field`](./Input.md) with `htmlFor` set to `id`, or `aria-label`. Inside a `<NowForm>` field, `Typeahead` takes `id`, `aria-describedby` and `aria-invalid` from the `NowForm` field context, so the label wiring is automatic. [`FieldWrapper`](./FieldWrapper.md) renders the label and hint.
- **Messages.** The defaults for `promptMessage` ("Type to search…") and `emptyMessage` ("No matches") differ on purpose. "No matches" for an empty query would mislead.

The panel sets no `aria-live` region. The `Searching…`, error and empty rows are plain text inside the listbox, so announcing them depends on the screen reader.

## Caveats

- **Leaving the input closes the panel.** Moving focus out of the input drops the typed text and closes the panel. Moving focus to the clear button keeps both. It also calls `onSearch("")`, so clear your results there. `Shift+Tab` back into the input then opens the panel with no stale results.
- **Background scroll locks while open.** The panel sets `overflow: hidden` on `<body>` and restores it on close.
- **Stale options show on focus.** Focusing the input opens the panel with the last `options` you supplied. Clear them when `onSearch` receives an empty string.
- **Multi-select is not supported.** `Typeahead` and [`useReferenceLookup`](./useReferenceLookup.md) are single-select only. There is no `multiple` prop and no chip UI. The transport carries multi-valued fields (a `glide_list` or `watch_list` field's `RecordValue.valuesList`), but no component renders them. The [reference widget](./useReferenceLookup.md) would show such a field as a single-select control, so don't wire a multi-valued reference field to it.
