# Textarea

A multi-line text field with error styling. Inside a [NowForm](./NowForm.md) field, it picks up the field's id and `aria-*` wiring.

Renders a native `<textarea class="ds-textarea">`.

```ts
import { Textarea } from "@servicenow/ui-react/Textarea";
```

## When to use

- For prose the user writes in sentences, such as a description, a work note, or a resolution.

Use [Input](./Input.md) for anything that fits on one line. A textarea invites a paragraph, which makes a short value awkward to enter and to display later.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Textarea.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Textarea.example.tsx -->
```tsx
import { Field } from "@servicenow/ui-react/Input";
import { Textarea } from "@servicenow/ui-react/Textarea";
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

<!-- PROPS-EXPLORER attrs="placeholder:text='Add a comment' aria-label:text=Comment rows:number=3 disabled:boolean" width="20rem" -->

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

## Props notes

`className`, `ref` (`HTMLTextAreaElement`), and every native textarea prop (`rows`, `value`, `defaultValue`, `onChange`, `maxLength`, `name`, `required`, `readOnly`, `disabled`) land on the `<textarea>`. The component adds no wrapper element.

## Sizing

`rows` sets the initial height. It is a starting size, not a limit: the field scrolls once content passes it. The default stylesheet also lets the user resize it vertically (`resize: vertical`).

The styled entry also sets `min-height: 80px`, so a small `rows` value does not shrink the field below that. Use `rows={3}` for a work note and `rows={6}` for a description.

Inside a [NowForm](./NowForm.md), set `rows` on the field marker. A textarea widget with no `rows` renders 4 rows.

```tsx
<NowField name="description" widget="textarea" rows={6} />
```

## Errors and counts

`invalid` on `Textarea` sets `aria-invalid="true"` and the error styling. `error` on the surrounding [`Field`](./Input.md) renders the message. Neither affects the other, and `Field` does not link its message to the control. Add `aria-describedby` yourself in a hand-built form.

`Field` hides `hint` while `error` is set, so a character count in `hint` disappears during an error:

```tsx
<Field label="Work note" hint={`${note.length}/400`} error={message} htmlFor="note">
	<Textarea id="note" value={note} invalid={!!message} onChange={/* … */} />
</Field>
```

Inside a `<NowForm>` field, `Textarea` takes `id`, `aria-describedby`, and `aria-invalid` from the `NowForm` field context. [`FieldWrapper`](./FieldWrapper.md) renders the label and hint. An explicit prop wins.

## Accessibility

- Name the textarea with [`Field`](./Input.md) and `htmlFor`, or with `aria-label`.
- Don't use `maxLength` as the only limit. The browser silently drops keystrokes, which reads as a broken keyboard. Validate and explain instead, as in the example.
- Announce a live character count with `aria-live="polite"` at most. Announcing every keystroke is worse than not announcing. Counting only near the limit is a common compromise.
- Don't disable resizing on a field meant for prose. Growing the box is an accessibility affordance.
- The component adds no keyboard behavior. It is a native `<textarea>`.
