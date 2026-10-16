# Input

A single-line text field, plus the `Field` wrapper that gives it a label, hint,
and error.

```ts
import { Field, Input } from "@servicenow/nui-react/Input";
```

## When to use

- `Input` for any single-line value — text, email, url, number, date.
- `Field` around any control that needs a label, hint, or validation message.
  It's not Input-specific: [Select](./Select.md), [Textarea](./Textarea.md), and
  [Typeahead](./Typeahead.md) all use it in their examples.

Inside a [NowForm](./NowForm.md) you don't reach for either — the
form's widgets render them for you. Use these directly for hand-built forms and
for custom widgets.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Input.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Input.example.tsx -->
```tsx
import { Field, Input } from "@servicenow/nui-react/Input";
import { MagnifyingGlassIcon } from "@servicenow/nui-react/icons";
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

			<Field label="Assigned to" htmlFor="assigned-to">
				<Input id="assigned-to" value="Abel Tuter" readOnly />
			</Field>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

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

Label / hint / error scaffolding around a single, hand-built form control — you own the `id` and pass it via `htmlFor`. For a schema-driven field inside `<NowForm>`, widgets use `FieldWrapper` instead: it derives its `ctx` from the form's own field data and publishes the id/describedby wiring via context, so `Input`/`Textarea`/`Select`/`Typeahead` pick it up on their own.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `React.ReactNode` | No | - | Label text, rendered above the control. |
| `hint` | `React.ReactNode` | No | - | Help text below the control. Hidden while `error` is set. |
| `error` | `React.ReactNode` | No | - | Validation message below the control. Takes precedence over `hint`. |
| `htmlFor` | `string` | No | - | `id` of the control the label points at. |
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

## Field and Input are separate on purpose

`Input` renders only the control, so `Field` can wrap anything:

```tsx
<Field label="State" htmlFor="state">
	<Select>…</Select>
</Field>
```

Wire `htmlFor` to the control's `id` yourself — `Field` doesn't generate ids or
inject them into children, because it can't know which descendant is the control.

Inside a `<NowForm>` field this is automatic instead: `Input` picks up its
`id`/`aria-describedby`/`aria-invalid` from the field's own
[`FieldWrapper`](./FieldWrapper.md), so a schema-driven widget built from
`Input` never wires any of this by hand.

## Errors

`invalid` on the control and `error` on the field are both needed: the first sets
`aria-invalid` and the error styling, the second renders the message a sighted
user reads.

```tsx
<Field label="Caller email" htmlFor="email" error={message}>
	<Input id="email" type="email" invalid={!!message} />
</Field>
```

`hint` is hidden while `error` is set, so the two never stack.

## Icons

`startIcon` / `endIcon` pin content inside the field's edges and add the
padding to match. They're for a search icon or a unit — not for buttons, which
can't be reached inside the field's box:

```tsx
<Input startIcon={<MagnifyingGlassIcon />} placeholder="Search incidents" />
<Input endIcon="%" inputMode="numeric" />
```

## Accessibility

- Every input needs a label. `Field` with `htmlFor` is the default route;
  `aria-label` is the fallback when no visible label exists.
- A placeholder is not a label. It vanishes on the first keystroke and is often
  skipped by screen readers.
- `invalid` alone sets `aria-invalid` but announces no reason. Always pair it with
  a visible message.
- `readOnly` keeps the field focusable and readable — right for a value the user
  should see but not change. `disabled` removes it from the tab order, so use it
  only for something genuinely inapplicable.
