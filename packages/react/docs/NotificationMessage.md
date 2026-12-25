# NotificationMessage

A message the user did not ask for: what the server said, what a rule decided, what went wrong. `NotificationStack` groups messages inline or as toasts.

`NotificationMessage` renders a `<div>` with `role="alert"` or `role="status"`, chosen by its `level`.

## When to use

- Text a business rule pushed with `gs.addInfoMessage`.
- A save or delete the server refused, or allowed with caveats.
- An app-level notice about state rather than about one field.

If the message is a verdict on one input, use the per-field errors on [NowField](./NowField.md). If the user must answer before anything else can happen, use [AlertDialog](./AlertDialog.md). A notification never blocks.

`<NowForm>` already renders its own messages through these components. Its [`messageOptions`](./FormMessages.md) pick one `display` placement per bucket (`load`, `action`, `session`). Use them directly only for surfaces outside a form.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/NotificationMessage.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/NotificationMessage.example.tsx -->
```tsx
import {
	NotificationMessage,
	NotificationStack,
} from "@servicenow/ui-react/NotificationMessage";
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

## Props

<!-- PROPS-EXPLORER children="Your changes were saved." attrs="heading:text=Saved" omit="autoDismiss dismissLabel" width="24rem" -->

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NotificationMessage.props.generated.md) -->
<!-- The below content is automatically added from ./generated/NotificationMessage.props.generated.md -->
### `NotificationMessage`

Also accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `level` | `NotificationLevel` | No | `"neutral"` | Severity. Sets the color, the icon, and the ARIA role (`negative` renders `role="alert"`; `caution` and `neutral` render `role="status"`). |
| `heading` | `React.ReactNode` | No | - | A short title line above the message. |
| `onDismiss` | `() => void` | No | - | Called when the user closes it. Passing this is what renders the close button; actually removing the message is the caller's job, since the caller owns the list it came from. |
| `dismissLabel` | `string` | No | `"Dismiss message"` | Accessible name for the close button. |
| `detail` | `string` | No | - | Diagnostic text for the same notification, rendered as a quieter second line inside the card. Kept in here rather than as a message of its own so it can never be separated from what it explains. |
| `autoDismiss` | `number` | No | - | Milliseconds before `onDismiss` is called on its own, shown as a bar shrinking along the bottom edge. The countdown pauses while the pointer is over the message or focus is inside it. Ignored without `onDismiss`. |
| `action` | `React.ReactNode` | No | - | A control rendered next to the close button, such as an Undo button. |

### `NotificationStack`

Also accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `placement` | `NotificationPlacement` | No | `"inline"` | `'inline'` stacks the notifications in flow. `'toast'` floats them at the viewport edge that `position` picks. It portals them to `<body>`, so the calling tree's overflow and transforms can't clip them. It overlaps them, and the ones behind show as a sliver past the front card. Either way, order the children oldest-first: a toast stack brings the last one to the front. |
| `position` | `NotificationToastPosition` | No | `"top"` | Where a `'toast'` stack floats in the viewport; inline stacks ignore it. |
<!-- MARKDOWN-AUTO-DOCS:END -->

Notes on props:

- `className` and any other `HTMLAttributes<HTMLDivElement>` prop go on the root `<div>`. Event handlers you pass for `onMouseEnter`, `onMouseLeave`, `onFocus` and `onBlur` run in addition to the pause logic.
- The component spreads the remaining props onto the root after `role` and `data-paused`. A `role` you pass replaces the level's role. Don't override it unless you want a different live-region behavior.
- `NotificationStack` forwards `className` and other div props the same way. It renders no role of its own.

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NotificationMessage.types.generated.md) -->
<!-- The below content is automatically added from ./generated/NotificationMessage.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `NotificationLevel` | `'neutral' \| 'caution' \| 'negative'` | How severe a notification is. Drives its color and how it's announced. |
| `NotificationPlacement` | `'inline' \| 'toast'` | Where a stack of notifications sits. |
| `NotificationToastPosition` | `'top-start' \| 'top' \| 'top-end' \| 'bottom-start' \| 'bottom' \| 'bottom-end'` | Which edge and side of the viewport a toast stack floats at. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Levels

`level` sets the color, the icon and the ARIA role. The default is `"neutral"`.

| `level` | Icon | Role | Use for |
| --- | --- | --- | --- |
| `neutral` | info (circle) | `status` | Information, confirmations. |
| `caution` | warning (triangle) | `status` | Something succeeded with caveats. |
| `negative` | cross (circle) | `alert` | A failure the user is waiting on. |

The root element also gets `ds-notification--{level}`. The icon is decorative (`aria-hidden`). The text must carry the meaning without the color or icon.

## Content

- `children` is the message body.
- `heading` renders a title line above it.
- `detail` renders a quieter second line below it, as a string. Use it for diagnostics that belong to the same message, so they can't separate from it.
- `action` renders a control between the message and the close button. Use it for one short action on the message, such as Undo.

```tsx
<NotificationMessage
	action={
		<Button size="sm" variant="secondary" onClick={undo}>
			Undo
		</Button>
	}
	onDismiss={() => close(id)}
>
	Desk 2-14 booked for Tue 18 Nov.
</NotificationMessage>
```

The action does not dismiss the message. To close it after the action, remove it in the action's handler.

## Placement

`NotificationStack` sets where a group of messages sits. `placement` is `"inline"` by default.

| `placement` | Renders | Use for |
| --- | --- | --- |
| `"inline"` | A column in normal flow. Messages take space and push content down. | A form's validation summary, a panel's status (a banner). |
| `"toast"` | A `position: fixed` group at one edge of the viewport, portaled to `<body>`. | Transient notices that shouldn't move the page. |

`position` sets the edge and the side of a toast stack. It is `"top"` (top center) by default. The values are `"top-start"`, `"top"`, `"top-end"`, `"bottom-start"`, `"bottom"` and `"bottom-end"`. `start` and `end` follow the text direction of the stack. The stack takes that direction from `<body>`, or from its own `dir` prop. An inline stack ignores `position`.

```tsx
<NotificationStack placement="toast" position="bottom">
	{toasts}
</NotificationStack>
```

A toast stack is at most `32rem` wide (less on narrow viewports). Its cards overlap in one grid cell.

CSS puts the last child in front, offsets the second to last and scales it down, and gives every earlier child the third offset. At the top the cards behind show below the front card. At the bottom they show above it. When you remove the front card, the next one comes forward.

**Order the children oldest-first.** CSS computes depth from the end of the list. The last child is the front card.

A stack of many simultaneous messages reads better inline than as a toast, because the cards behind the front one show only a sliver. During server-side rendering a `"toast"` stack renders in place, because there is no `<body>` to portal into.

## Dismissal

Passing `onDismiss` renders the close button. The component reports the click and nothing else. Removing the message is your job, because you own the list it came from:

```tsx
<NotificationMessage
	level="neutral"
	onDismiss={() => setNotes((n) => n.filter((x) => x.id !== id))}
>
	{text}
</NotificationMessage>
```

If the user shouldn't be able to close a message, omit `onDismiss`. A blocking condition is the clear case: hiding "3 mandatory fields are not filled in" removes the explanation while the form still blocks the save.

## Auto-dismiss

`autoDismiss={ms}` calls `onDismiss` after `ms` milliseconds and shows a bar that shrinks along the bottom edge. It is off by default and does nothing without `onDismiss`.

The countdown pauses while the pointer is over the message or focus is inside it. When it resumes, it finishes the time that was left instead of restarting. The timer only calls `onDismiss`. You still remove the message.

```tsx
<NotificationMessage level="neutral" autoDismiss={5000} onDismiss={() => close(id)}>
	Saved.
</NotificationMessage>
```

Avoid `autoDismiss` on `negative` messages the user needs to read or act on.

## Accessibility

The role comes from `level`:

- `negative` renders `role="alert"`, which interrupts the screen reader.
- `caution` and `neutral` render `role="status"`, which waits for a gap in speech.

The component sets no `aria-live`, `aria-atomic` or focus handling beyond those roles. It never moves focus. A card with `role="alert"` or `role="status"` is a live region. Mount each notification once. A new `key` with the same text creates a new element, and the live region can announce it again.

The close button is a real `<button type="button">` with `aria-label="Dismiss message"`. Set `dismissLabel` when several stacks share a page and the label must say which one it closes. The timer bar is `aria-hidden`.

## Caveats

- **`role` can be overridden.** A `role` prop replaces the level-derived role. The color and icon still follow `level`.
- **Changing `autoDismiss` mid-countdown only restarts the bar.** The bar restarts. The pending timeout keeps its original deadline. The new duration applies after the next pause and resume, or on a new mount. Give the message a new `key` to restart both.
