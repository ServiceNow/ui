# Input

A text field with a size scale, error styling, and optional icons, plus the `Field` wrapper that adds a label, hint, and error message.

`Input` renders a native `<input>`.

## When to use

- `Input` for any single-line value: text, email, url, number, date.
- `Field` around any control that needs a visible label, hint, or error message. It works with any control, including [Select](./Select.md), [Textarea](./Textarea.md), and [Typeahead](./Typeahead.md).
- [Textarea](./Textarea.md) for multi-line text.

Inside a [NowForm](./NowForm.md), the form's widgets render these for you. Use them directly for hand-built forms and custom widgets.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Input.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Input.example.tsx -->
```tsx
import { Field, Input } from "@servicenow/ui-react/Input";
import { MagnifyingGlassIcon } from "@servicenow/ui-react/icons";
import { useState } from "react";

export default function Example() {
	const [email, setEmail] = useState("");
	const invalid = email !== "" && !email.includes("@");

	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 360 }}>
			{/* `Field` owns the label, hint, and error; `Input` owns the control. */}
			<Field
				label="Short description"
				hint="One line, no punctuation."
				htmlFor="short-description"
			>
				<Input id="short-description" placeholder="VPN drops repeatedly" />
			</Field>

			<Field
				label="Caller email"
				htmlFor="caller-email"
				error={invalid ? "Enter a valid email address." : undefined}
			>
				<Input
					id="caller-email"
					type="email"
					value={email}
					invalid={invalid}
					onChange={(event) => setEmail(event.target.value)}
				/>
			</Field>

			<Field label="Search" htmlFor="search">
				<Input
					id="search"
					startIcon={<MagnifyingGlassIcon />}
					placeholder="Search incidents"
				/>
			</Field>

			<Field label="Assigned to" htmlFor="assigned-to-readonly">
				<Input id="assigned-to-readonly" value="Abel Tuter" readOnly />
			</Field>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- PROPS-EXPLORER attrs="placeholder:text=Search aria-label:text=Search disabled:boolean" width="16rem" -->

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Input.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Input.props.generated.md -->
### `Input`

The native numeric `size` attribute (width in characters) is replaced by the height scale; set a width with CSS instead.

Also accepts every prop of `Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>` (from `typescript`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `size` | `InputSize` | No | `"md"` | Height/padding scale. |
| `invalid` | `boolean` | No | `false` | Mark the field as failing validation — sets `aria-invalid` and the error styling. Pair with a visible message (see `Field`'s `error`). Inside a `<NowForm>` field this defaults to whether that field has errors, so most widgets never need to pass it. |
| `startIcon` | `React.ReactNode` | No | - | Icon or short text pinned inside the field's leading edge. |
| `endIcon` | `React.ReactNode` | No | - | Icon or short text pinned inside the field's trailing edge. |

### `Field`

Label / hint / error scaffolding around a single, hand-built form control. It publishes the label, hint and error ids through `FieldA11yContext`, so `Input`, `Textarea`, `Select`, `Typeahead`, `RadioGroup` and `ToggleGroup` wire their own name and description. For a schema-driven field inside `<NowForm>`, widgets use `FieldWrapper` instead: it derives its `ctx` from the form's own field data. NowForm publishes the id/describedby wiring via context, so `Input`/`Textarea`/`Select`/`Typeahead` pick it up on their own.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `React.ReactNode` | No | - | Label text, rendered above the control. |
| `hint` | `React.ReactNode` | No | - | Help text below the control. Hidden while `error` is set. |
| `error` | `React.ReactNode` | No | - | Validation message below the control. Takes precedence over `hint`. |
| `htmlFor` | `string` | No | - | `id` of the control the label points at. Omit it to let `Input`, `Textarea`, `Select` and `Typeahead` take a generated id. |
| `children` | `React.ReactNode` | Yes | - | The control itself. |
| `className` | `string` | No | - |  |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Input.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Input.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `InputSize` | `'xs' \| 'sm' \| 'md' \| 'lg'` | Field height scale: xs 24, sm 32, md 40, lg 48px. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Where props land

- `Input` renders `<input class="ds-input ds-input--{size}">`. `className`, `style`, `ref` (`HTMLInputElement`), and all other props go to the `<input>`.
- If `startIcon` or `endIcon` is set, the `<input>` sits inside `<span class="ds-input-wrap">` with the icons in `ds-input-wrap__affix` spans. `className` still targets the `<input>`, not the wrapper.
- `Field` renders `<div class="ds-field">` and applies `className` there. It accepts no other props, so it forwards no `ref` or `data-*` attributes.

## Field and Input

`Field` wraps any control. `Input` renders only the control.

```tsx
<Field label="State" htmlFor="state">
	<Select>
		<SelectTrigger id="state">{/* … */}</SelectTrigger>
		{/* … */}
	</Select>
</Field>
```

If `label` is falsy, `Field` renders no `<label>`.

`Field` passes its wiring to the control through the field context. Set `htmlFor` on `Field` and the same `id` on the control, or omit both. Without `htmlFor`, `Field` generates an id, and `Input`, `Textarea`, `Select` and `Typeahead` take it.

A group control has no element that a `<label for>` can name. `RadioGroup` and `ToggleGroup` read the label's id from the field context and set `aria-labelledby` on themselves. An `aria-label` or `aria-labelledby` that you pass wins.

```tsx
<Field label="Floor">
	<RadioGroup>
		<RadioGroupItem value="1" label="Floor 1" />
		<RadioGroupItem value="2" label="Floor 2" />
	</RadioGroup>
</Field>
```

A composite control that you build yourself reads the same wiring with [`useFieldA11y()`](./FieldWrapper.md#also-exported). Set `aria-labelledby={useFieldA11y()?.labelId}` on its group element.

Inside a `<NowForm>` field, `Input` reads the field's wiring from the `NowForm` field context instead. It uses that `id` and `aria-describedby`, and sets `aria-invalid` when the field has errors. An explicit prop on `Input` wins over the context value. [`FieldWrapper`](./FieldWrapper.md) renders the label and hint.

## Errors and hints

`Field` renders `error` as `<span class="ds-field__error">` with a warning icon. It renders `hint` as `<span class="ds-field__hint">` only while `error` is falsy. The two never show together.

Each span has a generated `id`. The control gets the id of the visible span in `aria-describedby`, so a screen reader announces the hint or the error with the control. While `error` is set, `Input`, `Textarea`, `Select` and `Typeahead` also set `aria-invalid`. An explicit `invalid` or `aria-describedby` prop on the control wins.

```tsx
<Field label="Caller email" htmlFor="email" hint="Work address" error={message}>
	<Input id="email" type="email" />
</Field>
```

## Icons

`startIcon` and `endIcon` pin content inside the field's edges and add matching padding. Use them for a search icon or a unit. Don't put buttons there: the affix spans set `pointer-events: none`, so clicks pass through to the input.

```tsx
<Input startIcon={<MagnifyingGlassIcon />} placeholder="Search incidents" />
<Input endIcon="%" inputMode="numeric" />
```

## Accessibility

- Every input needs a name. Use `Field` with `htmlFor`, or `aria-label` when no visible label exists.
- A placeholder is not a label. It disappears on the first keystroke.
- `invalid` sets `aria-invalid="true"` but gives no reason. Show the reason in `Field`'s `error`, which `Field` links to the control.
- `readOnly` keeps the input focusable and submitted with its form. `disabled` removes it from the tab order and from submission.
- The component adds no keyboard behavior. It is a native `<input>`.
