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
| `endIcon` | `React.ReactNode` | No | - | Icon or short text pinned inside the field's trailing edge. Not clickable: use `endAction` for anything interactive. |
| `endAction` | `React.ReactNode` | No | - | Clickable content such as a button, pinned inside the field's trailing edge. Replaces `endIcon`. Does not inherit `disabled` or `readOnly`. |

### `Field`

Label / hint / error scaffolding around a single, hand-built form control. You own the `id` and pass it via `htmlFor`. For a schema-driven field inside `<NowForm>`, widgets use `FieldWrapper` instead: it derives its `ctx` from the form's own field data. NowForm publishes the id/describedby wiring via context, so `Input`/`Textarea`/`Select`/`Typeahead` pick it up on their own.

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

## Where props land

- `Input` renders `<input class="ds-input ds-input--{size}">`. `className`, `style`, `ref` (`HTMLInputElement`), and all other props go to the `<input>`.
- If you set `startIcon`, `endIcon`, or `endAction`, the `<input>` sits inside `<span class="ds-input-wrap">` with the icons in `ds-input-wrap__affix` spans. `endAction` renders in a `ds-input-wrap__action` span, a sibling of the `<input>`. It also adds `ds-input-wrap--action` to the wrapper. `className` still targets the `<input>`, not the wrapper.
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

`Field` generates no ids and injects nothing into its children. Set `htmlFor` on `Field` and the same `id` on the control. If `label` is falsy, `Field` renders no `<label>`.

Inside a `<NowForm>` field, `Input` reads the field's wiring from the `NowForm` field context instead. It uses that `id` and `aria-describedby`, and sets `aria-invalid` when the field has errors. An explicit prop on `Input` wins over the context value. [`FieldWrapper`](./FieldWrapper.md) renders the label and hint.

## Errors and hints

`Field` renders `error` as `<span class="ds-field__error">` with a warning icon. It renders `hint` as `<span class="ds-field__hint">` only while `error` is falsy. The two never show together.

`Field` does not link either span to the control. Neither span has an `id`, and `Field` sets no `aria-describedby`. `Input` sets `aria-invalid` only if you pass `invalid` (or a `<NowForm>` field reports errors), and `Field`'s `error` has no effect on it. Pass `invalid`, and link a message element that you render yourself:

```tsx
<Field label="Caller email" htmlFor="email">
	<Input
		id="email"
		type="email"
		invalid={!!message}
		aria-describedby={message ? "email-error" : undefined}
	/>
	{message ? <span id="email-error">{message}</span> : null}
</Field>
```

`Field`'s `error` span cannot take an `id`, so a hand-built form that needs the message linked must render its own message element, as above. Inside a `<NowForm>`, `FieldWrapper` does this wiring for you.

## Icons

`startIcon` and `endIcon` pin content inside the field's edges and add matching padding. Use them for a search icon or a unit. Don't put buttons there: the affix spans set `pointer-events: none`, so clicks pass through to the input. For anything clickable, use `endAction`.

```tsx
<Input startIcon={<MagnifyingGlassIcon />} placeholder="Search incidents" />
<Input endIcon="%" inputMode="numeric" />
```

## End action

`endAction` pins clickable content, such as a button, inside the field's trailing edge. The action shares the field's border and focus ring, takes the place of `endIcon` when both are set, and keeps its pointer events. The input reserves space for the action's measured width, so text stops before it.

```tsx
<form onSubmit={ask}>
	<Input
		aria-label="Question"
		placeholder="Ask anything"
		endAction={<Button type="submit" size="xs">Ask AI</Button>}
	/>
</form>
```

```tsx
const [visible, setVisible] = useState(false);

<Input
	aria-label="Password"
	type={visible ? "text" : "password"}
	endAction={
		<Button
			type="button"
			variant="bare"
			size="xs"
			aria-label="Show password"
			aria-pressed={visible}
			onClick={() => setVisible(!visible)}
		>
			{visible ? <EyeClosedIcon /> : <EyeOpenIcon />}
		</Button>
	}
/>
```

The action is a sibling of the `<input>`, so it does not inherit `disabled` or `readOnly`. Set them on the action yourself.

## Accessibility

- Every input needs a name. Use `Field` with `htmlFor`, or `aria-label` when no visible label exists.
- A placeholder is not a label. It disappears on the first keystroke.
- `invalid` sets `aria-invalid="true"` but gives no reason. Link a visible message with `aria-describedby`.
- `readOnly` keeps the input focusable and submitted with its form. `disabled` removes it from the tab order and from submission.
- Give an icon-only `endAction` button a fixed `aria-label`. For a toggle, show its state with `aria-pressed` and keep the label the same. Tab from the input reaches the action.
- The component adds no keyboard behavior. It is a native `<input>`.
