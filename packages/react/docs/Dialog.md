# Dialog

A modal panel over the page, for a focused task.

Wraps Radix `Dialog` and renders `<div role="dialog">` in a portal over a dimmed overlay.

## When to use

- For a task that keeps the user's place: add a work note, reassign, pick a template.
- For detail that would swamp the page inline.
- As a side sheet with `placement="end"`: a full-height panel at the inline end. Use it for a list or detail the user checks without leaving the page, such as a record's activity. `size` sets its width.

Use [AlertDialog](./AlertDialog.md) to confirm something destructive. It ignores overlay clicks. Use a [Popover](./Popover.md) for a small, non-modal editor attached to a control.

A dialog blocks the page. If the task involves more than a handful of fields, use a route instead.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Dialog.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Dialog.example.tsx -->
```tsx
import { Button } from "@servicenow/ui-react/Button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogTitle,
	DialogTrigger,
} from "@servicenow/ui-react/Dialog";
import { Field } from "@servicenow/ui-react/Input";
import { Textarea } from "@servicenow/ui-react/Textarea";

export default function Example() {
	return (
		<Dialog>
			<DialogTrigger asChild>
				<Button>Add work note</Button>
			</DialogTrigger>

			<DialogContent>
				<DialogTitle>Add work note</DialogTitle>
				<DialogDescription>
					Visible to fulfillers, not to the caller.
				</DialogDescription>

				<Field label="Note" htmlFor="note">
					<Textarea id="note" rows={3} placeholder="What changed?" />
				</Field>

				<DialogFooter>
					<DialogClose asChild>
						<Button variant="secondary">Cancel</Button>
					</DialogClose>
					<DialogClose asChild>
						<Button>Add</Button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Anatomy

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Dialog.anatomy.generated.md) -->
<!-- The below content is automatically added from ./generated/Dialog.anatomy.generated.md -->
![Dialog anatomy: Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogBody, DialogFooter, DialogClose](./anatomy/Dialog.svg)

```text
<Dialog>
  <DialogTrigger />            optional
  <DialogContent>              controlled by DialogTrigger (aria-controls)
    <DialogHeader>             optional
      <DialogTitle />          required · names DialogContent (aria-labelledby)
      <DialogDescription />    describes DialogContent (aria-describedby)
    <DialogBody />             optional
    <DialogFooter>
      <DialogClose />
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Dialog.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Dialog.props.generated.md -->
### `Dialog`

Root. Renders no element. `modal` defaults to `true`.

Accepts every prop of `DialogProps` (from `@radix-ui/react-dialog`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | No | - |  |
| `open` | `boolean` | No | - |  |
| `defaultOpen` | `boolean` | No | - |  |
| `onOpenChange` | `(open: boolean) => void` | No | - |  |
| `modal` | `boolean` | No | - |  |

### `DialogTrigger`

Renders `<button>`. Optional. Opens the dialog. Leave it out when you control `open`. Use `asChild` to keep your own button.

Accepts every prop of `DialogTriggerProps` (from `@radix-ui/react-dialog`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `DialogClose`

Renders `<button>`. Closes the dialog. Wrap your button with `asChild`.

Accepts every prop of `DialogCloseProps` (from `@radix-ui/react-dialog`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `DialogContent`

Renders `<div role="dialog">` with the class `ds-dialog-content`. The panel. Portals to `<body>`. `size` sets the width; `placement="end"` docks it as a full-height side sheet. Controlled by `DialogTrigger` (`aria-controls`).

Also accepts every prop of the Radix `Dialog.Content` primitive (from `@radix-ui/react-dialog`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `hideCloseButton` | `boolean` | No | `false` | Hide the built-in "✕" close button in the corner. Set only when the dialog offers another way out. Escape and the overlay click still close it. |
| `size` | `DialogSize` | No | `"md"` | Width. Never wider than the viewport less a 16px gutter on each side. |
| `placement` | `DialogPlacement` | No | `"center"` | `"end"` docks the dialog as a full-height side sheet at the inline end (right in LTR, left in RTL); `size` sets its width. |
| `asChild` | `boolean` | No | - |  |
| `forceMount` | `true` | No | - | Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries. |
| `onEscapeKeyDown` | `(event: KeyboardEvent) => void` | No | - | Event handler called when the escape key is down. Can be prevented. |
| `onPointerDownOutside` | `(event: PointerDownOutsideEvent) => void` | No | - | Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`. Can be prevented. |
| `onFocusOutside` | `(event: FocusOutsideEvent) => void` | No | - | Event handler called when the focus moves outside of the `DismissableLayer`. Can be prevented. |
| `onInteractOutside` | `(event: FocusOutsideEvent \| PointerDownOutsideEvent) => void` | No | - | Event handler called when an interaction happens outside the `DismissableLayer`. Specifically, when a `pointerdown` event happens outside or focus moves outside of it. Can be prevented. |
| `onOpenAutoFocus` | `(event: Event) => void` | No | - | Event handler called when auto-focusing on open. Can be prevented. |
| `onCloseAutoFocus` | `(event: Event) => void` | No | - | Event handler called when auto-focusing on close. Can be prevented. |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `DialogTitle`

Renders `<h2>` with the class `ds-dialog-title`. Required. The dialog's heading. It can also sit directly in `DialogContent`. Names `DialogContent` (`aria-labelledby`).

Accepts every prop of `DialogTitleProps` (from `@radix-ui/react-dialog`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `DialogDescription`

Renders `<p>` with the class `ds-dialog-description`. Supporting line. Omit it only with `aria-describedby={undefined}` on `DialogContent`. It can also sit directly in `DialogContent`. Describes `DialogContent` (`aria-describedby`).

Accepts every prop of `DialogDescriptionProps` (from `@radix-ui/react-dialog`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `DialogHeader`

Renders `<div>` with the class `ds-dialog-header`. Optional. Holds the title and description in a sectioned dialog.

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

### `DialogBody`

Renders `<div>` with the class `ds-dialog-body`. Optional. The middle of a sectioned dialog. As a direct child of `DialogContent`, it is the only part that scrolls.

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

### `DialogFooter`

Renders `<div>` with the class `ds-dialog-footer`. End-aligned, wrapping row for the actions.

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).
<!-- MARKDOWN-AUTO-DOCS:END -->

Notes:

- `DialogContent` renders the portal and overlay for you. Render no `Portal` or overlay of your own.
- `className` and `ref` on `DialogContent` reach the panel `<div>`. The panel always carries `ds-panel` and `ds-dialog-content`.
- `className` on the title, description, header, body and footer parts reaches that element.

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Dialog.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Dialog.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `DialogSize` | `'sm' \| 'md' \| 'lg' \| 'xl'` | Dialog width: sm 300px, md 512px, lg 800px, xl 1140px. |
| `DialogPlacement` | `'center' \| 'end'` | Where the dialog sits: centered, or a full-height sheet at the inline end. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Scrolling and sections

`DialogContent` has `max-height: 85vh` and `overflow: auto`. Long content scrolls inside the panel, not the page. Skip any extra `maxHeight` or `ScrollArea`.

To keep the title and footer visible while the content scrolls, use the sectioned layout. When `DialogBody` is a direct child of `DialogContent`, the panel drops its padding and the sections own it. Only the body scrolls:

```tsx
<DialogContent>
	<DialogHeader>
		<DialogTitle>Activity</DialogTitle>
		<DialogDescription>Latest first.</DialogDescription>
	</DialogHeader>
	<DialogBody>{/* long content */}</DialogBody>
	<DialogFooter>
		<DialogClose asChild>
			<Button variant="secondary">Close</Button>
		</DialogClose>
	</DialogFooter>
</DialogContent>
```

With `placement="end"`, the panel is full height and `max-height` is removed.

## Controlled and uncontrolled

Without `open`, Radix tracks the state and `DialogTrigger` opens the dialog. If something else opens it, drive `open` yourself:

```tsx
const [open, setOpen] = useState(false);

<Dialog open={open} onOpenChange={setOpen}>
	<DialogContent>{/* … */}</DialogContent>
</Dialog>;
```

`onOpenChange` fires for every close path: the corner close button, Escape, a click on the overlay, and `DialogClose`. Put unsaved-changes checks there, not on individual buttons. If you control `open`, ignore `onOpenChange(false)` to veto a close.

## Hiding the close button

`hideCloseButton` (default `false`) removes the corner close button. The button has `aria-label="Close"`. Escape and the overlay click still close the dialog, so the prop only changes the visible affordance. If the footer already offers a clear way out, set it.

```tsx
<DialogContent hideCloseButton>{/* … */}</DialogContent>
```

## Accessibility

- Always render `DialogTitle`. Radix points `aria-labelledby` at it. If you omit it, Radix logs a `console.error`. The dialog then has no accessible name.
- Render `DialogDescription`, or pass `aria-describedby={undefined}` on `DialogContent` to opt out. Without either, Radix logs a `console.warn`.
- On open, focus moves into the panel and stays trapped there. Escape closes the dialog.
- On close, focus returns to the element that had focus when the dialog opened, for example the button that set the open state. If that element is gone, focus goes to `DialogTrigger`. Keep one of them mounted so focus has somewhere to land. A non-modal dialog that closes from an outside click or focus move leaves focus where you put it.
- To send focus somewhere else on close, call `event.preventDefault()` in `onCloseAutoFocus` and then move focus yourself.
- While the dialog is open, Radix hides the rest of the page from assistive technology. It also blocks page scroll and pointer interaction outside the panel.
- `DialogContent` portals to `<body>`, so an `overflow: hidden` ancestor can't clip it.
- If you set `modal={false}` on `Dialog`, Radix drops the overlay, the focus trap and the outside-interaction block.
