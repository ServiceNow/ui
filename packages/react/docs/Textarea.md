# Textarea

A multi-line text field.

```ts
import { Textarea } from "@servicenow/react-components/Textarea";
```

## When to use

- For prose the user writes in sentences — a description, a work note, a
  resolution.

Use [Input](./Input.md) for anything that fits on one line. A textarea invites a
paragraph, so giving one to a short value produces awkward input and awkward
display everywhere the value is shown later.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Textarea.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Textarea.example.tsx -->
```tsx
import { Field } from "@servicenow/react-components/Input";
import { Textarea } from "@servicenow/react-components/Textarea";
import { useState } from "react";

const LIMIT = 400;

export default function Example() {
	const [note, setNote] = useState("");
	const tooLong = note.length > LIMIT;

	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 420 }}>
			<Field
				label="Description"
				hint="What happened, and what you expected."
				htmlFor="description"
			>
				<Textarea id="description" rows={4} />
			</Field>

			<Field
				label="Work note"
				htmlFor="work-note"
				hint={`${note.length}/${LIMIT}`}
				error={tooLong ? `Trim to ${LIMIT} characters or fewer.` : undefined}
			>
				<Textarea
					id="work-note"
					rows={3}
					value={note}
					invalid={tooLong}
					onChange={(event) => setNote(event.target.value)}
				/>
			</Field>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Textarea.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Textarea.props.generated.md -->
Also accepts every prop of `React.TextareaHTMLAttributes<HTMLTextAreaElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `invalid` | `boolean` | No | `false` | Mark the field as failing validation — sets `aria-invalid` and the error styling. Inside a `<NowForm>` field this defaults to whether that field has errors, so most widgets never need to pass it. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Textarea.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Textarea.types.generated.md -->
_`Textarea` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Sizing

`rows` sets the initial height and comes from the underlying `<textarea>`. It's a
starting size, not a limit — the field scrolls once the content passes it. Pick a
number that fits the *typical* entry: `rows={3}` for a work note, `rows={6}` for a
description.

Inside a [NowForm](./NowForm.md), set it on the field marker instead:

```tsx
<NowField name="description" widget="textarea" rows={6} />
```

## Errors and counts

Same split as [Input](./Input.md): `invalid` on the control sets `aria-invalid` and
the error styling, `error` on the surrounding `Field` renders the message. A
character count fits naturally in `hint`, which `Field` hides while an error is
showing:

```tsx
<Field label="Work note" hint={`${note.length}/400`} error={message} htmlFor="note">
	<Textarea id="note" value={note} invalid={!!message} onChange={…} />
</Field>
```

Inside a `<NowForm>` field this is automatic instead: `Textarea` picks up its
`id`/`aria-describedby`/`aria-invalid` from the field's own
[`FieldWrapper`](./FieldWrapper.md).

## Accessibility

- Label it — [`Field`](./Input.md) with `htmlFor`, or `aria-label`.
- Don't use `maxLength` as your only limit. It silently drops keystrokes, which
  reads as a broken keyboard. Validate and explain instead, as above.
- A live character count belongs in `aria-live="polite"` at most; announcing on
  every keystroke is worse than not announcing at all. Counting down only near the
  limit is the usual compromise.
- Never disable resizing for a field meant to hold prose — being able to grow the
  box is an accessibility affordance, not a decoration.
