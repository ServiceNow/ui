# NotificationMessage

A message the user did not ask for: what the server said, what a rule decided,
what went wrong. Coloured and announced by its level, and closable when there is
somewhere for the dismissal to go.

```ts
import {
	NotificationMessage,
	NotificationStack,
} from "@servicenow/nui-react/NotificationMessage";
```

## When to use

- To relay text a business rule pushed with `gs.addInfoMessage`.
- To report a save or delete that the server refused, or allowed with caveats.
- To carry any app-level notice that is about state rather than about a field.

Reach for the per-field errors on [NowField](./NowField.md) instead when the
message is a verdict on one input — a notification is for things no single field
owns. Reach for [AlertDialog](./AlertDialog.md) when the user has to answer
before anything else can happen; a notification never blocks.

`<NowForm>` already renders its own messages through these, placed by its
[`messageOptions`](./FormMessages.md) — one `display` placement per bucket, so
`load`, `action` and `session` messages can each land somewhere different. You
only need them directly for surfaces outside a form.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/NotificationMessage.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/NotificationMessage.example.tsx -->
```tsx
import {
	NotificationMessage,
	NotificationStack,
} from "@servicenow/nui-react/NotificationMessage";
import { useState } from "react";

type Note = {
	id: number;
	level: "neutral" | "caution" | "negative";
	text: string;
};

const initial: Note[] = [
	{ id: 1, level: "neutral", text: "Linked tasks were reassigned." },
	{ id: 2, level: "caution", text: "Two attachments were skipped." },
	{
		id: 3,
		level: "negative",
		text: "This claim is locked and may not be saved.",
	},
];

export default function Example() {
	const [notes, setNotes] = useState(initial);
	const close = (id: number) =>
		setNotes((prev) => prev.filter((n) => n.id !== id));

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
			<NotificationStack>
				{notes.map((note) => (
					<NotificationMessage
						key={note.id}
						level={note.level}
						onDismiss={() => close(note.id)}
					>
						{note.text}
					</NotificationMessage>
				))}
			</NotificationStack>
			{notes.length === 0 && (
				<button type="button" onClick={() => setNotes(initial)}>
					Bring them back
				</button>
			)}
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Placement

`<NotificationStack>` decides where a group of notifications sits.

`placement="inline"` (the default) stacks them in flow, so they take up space
and push the content below them down. Use it when the messages are part of the
page — a form's validation summary, a panel's status.

`placement="toast"` floats them at the top centre of the viewport, portaled to
`<body>` so nothing in the calling tree's `overflow` or `transform` can clip
them. The cards overlap: the last child is the one in front, and the ones behind
show as a sliver beneath it. Dismissing the front card brings the next forward,
so nothing is lost in a deep stack — but a stack is not a list, and a surface
with many simultaneous messages reads better inline.

**Order the children oldest-first.** Depth is computed in CSS from the end of
the list, so the last child is the front of the stack.

## Dismissal

Passing `onDismiss` is what renders the close button. The component reports the
click and nothing more — removing the message is the caller's job, because the
caller owns the list it came from:

```tsx
<NotificationMessage level="neutral" onDismiss={() => setNotes((n) => n.filter((x) => x.id !== id))}>
	{text}
</NotificationMessage>
```

Omit `onDismiss` for anything the user should not be able to close. A blocking
condition is the clear case: hiding "3 mandatory fields are not filled in" while
the save is still blocked removes the explanation without removing the problem.

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NotificationMessage.props.generated.md) -->
<!-- The below content is automatically added from ./generated/NotificationMessage.props.generated.md -->
### `NotificationMessage`

Also accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `level` | `NotificationLevel` | No | `"neutral"` | Severity. |
| `heading` | `React.ReactNode` | No | - | A short title line above the message. |
| `onDismiss` | `() => void` | No | - | Called when the user closes it. Passing this is what renders the close button; actually removing the message is the caller's job, since the caller owns the list it came from. |
| `dismissLabel` | `string` | No | `"Dismiss message"` | Accessible name for the close button. |
| `detail` | `string` | No | - | Diagnostic text for the same notification, rendered as a quieter second line inside the card. Kept in here rather than as a message of its own so it can never be separated from what it explains. |
| `autoDismiss` | `number` | No | - | Milliseconds before `onDismiss` is called on its own, shown as a bar shrinking along the bottom edge. The countdown pauses while the pointer is over the message or focus is inside it. Ignored without `onDismiss`. |

### `NotificationStack`

Also accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `placement` | `NotificationPlacement` | No | `"inline"` | `'inline'` stacks the notifications in flow. `'toast'` floats them at the top centre of the viewport — portaled to `<body>`, so nothing in the calling tree's overflow or transforms can clip them — and overlaps them so the ones behind show as a sliver beneath the front card. Either way, order the children oldest-first: a toast stack brings the last one to the front. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NotificationMessage.types.generated.md) -->
<!-- The below content is automatically added from ./generated/NotificationMessage.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `NotificationLevel` | `'neutral' \| 'caution' \| 'negative'` | How severe a notification is. Drives its colour and how it's announced. |
| `NotificationPlacement` | `'inline' \| 'toast'` | Where a stack of notifications sits. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Accessibility

`level` sets the ARIA role, so severity is announced and not merely coloured:

- `negative` renders `role="alert"`, which interrupts the screen reader. It is the
  verdict on something the user is waiting for.
- `caution` and `neutral` render `role="status"`, which waits for a gap in speech.

Two consequences worth planning for:

- Colour is not the message. The border colour reinforces `level`; the text has
  to carry the meaning on its own.
- A card that mounts inside a live region is announced when it appears, so send
  each notification once. Re-rendering the same text under a new `key` reads as
  a new message and will be announced again.

The close button carries an `aria-label` — `"Dismiss message"` by default,
overridable via `dismissLabel` when several stacks share a page and the label
needs to say which one it closes.
