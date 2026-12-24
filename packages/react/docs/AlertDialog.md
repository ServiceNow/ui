# AlertDialog

A modal that interrupts to confirm something consequential.

Wraps Radix `AlertDialog` and renders `<div role="alertdialog">` in a portal over a dimmed overlay.

## When to use

- To confirm a destructive or irreversible action: delete, discard, overwrite.
- To make the user acknowledge a consequence before it happens.

Use [Dialog](./Dialog.md) for anything else. An alert dialog has no close button and ignores clicks on the overlay. Escape still closes it, so the user must choose or press Escape. That fits "delete this record?" and not "add a work note".

To confirm a [NowForm](./NowForm.md) action, set `confirm` on the action instead. The form renders the dialog for you.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/AlertDialog.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/AlertDialog.example.tsx -->
```tsx
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@servicenow/ui-react/AlertDialog";
import { Button } from "@servicenow/ui-react/Button";
import { TrashIcon } from "@servicenow/ui-react/icons";

export default function Example() {
	return (
		<AlertDialog>
			<AlertDialogTrigger asChild>
				<Button variant="negative" startIcon={<TrashIcon />}>
					Delete incident
				</Button>
			</AlertDialogTrigger>

			<AlertDialogContent>
				<AlertDialogTitle>Delete INC0010023</AlertDialogTitle>
				<AlertDialogDescription>
					INC0010023 and its work notes will be removed. This can't be undone.
				</AlertDialogDescription>
				<AlertDialogFooter>
					<AlertDialogCancel asChild>
						<Button variant="secondary">Keep it</Button>
					</AlertDialogCancel>
					<AlertDialogAction asChild>
						{/* The confirming action repeats the destructive variant. */}
						<Button variant="negative" onClick={() => console.log("deleted")}>
							Delete
						</Button>
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Anatomy

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/AlertDialog.anatomy.generated.md) -->
<!-- The below content is automatically added from ./generated/AlertDialog.anatomy.generated.md -->
![AlertDialog anatomy: AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogBody, AlertDialogFooter, AlertDialogCancel, AlertDialogAction](./anatomy/AlertDialog.svg)

```text
<AlertDialog>
  <AlertDialogTrigger />            optional
  <AlertDialogContent>              controlled by AlertDialogTrigger (aria-controls)
    <AlertDialogHeader>             optional
      <AlertDialogTitle />          required · names AlertDialogContent (aria-labelledby)
      <AlertDialogDescription />    required · describes AlertDialogContent (aria-describedby)
    <AlertDialogBody />             optional
    <AlertDialogFooter>
      <AlertDialogCancel />
      <AlertDialogAction />
```
<!-- MARKDOWN-AUTO-DOCS:END -->

`AlertDialogHeader` and `AlertDialogBody` are plain `<div>` elements. When `AlertDialogBody` is a direct child of the panel, only the body scrolls. The header and footer stay put.

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/AlertDialog.props.generated.md) -->
<!-- The below content is automatically added from ./generated/AlertDialog.props.generated.md -->
### `AlertDialog`

Root. Renders no element. Always modal.

Accepts every prop of `AlertDialogProps` (from `@radix-ui/react-alert-dialog`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | No | - |  |
| `defaultOpen` | `boolean` | No | - |  |
| `open` | `boolean` | No | - |  |
| `onOpenChange` | `(open: boolean) => void` | No | - |  |

### `AlertDialogTrigger`

Renders `<button>`. Optional. Opens the dialog. Leave it out when you control `open`. Use `asChild` to keep your own button.

Accepts every prop of `AlertDialogTriggerProps` (from `@radix-ui/react-alert-dialog`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `AlertDialogAction`

Renders `<button>`. Confirms and closes. Wrap your button with `asChild`.

Accepts every prop of `AlertDialogActionProps` (from `@radix-ui/react-alert-dialog`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `AlertDialogCancel`

Renders `<button>`. Dismisses and closes. Receives initial focus when rendered. Wrap your button with `asChild`.

Accepts every prop of `AlertDialogCancelProps` (from `@radix-ui/react-alert-dialog`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `AlertDialogContent`

Renders `<div role="alertdialog">` with the class `ds-dialog-content`. The panel. Portals to `<body>`. Has no close button, and a click on the overlay does not close it. Escape still does. Controlled by `AlertDialogTrigger` (`aria-controls`).

The dialog panel, portaled over a modal overlay. Unlike `DialogContent` it has no close button and ignores clicks on the overlay. The user picks `AlertDialogAction` or `AlertDialogCancel`, or presses Escape. Initial focus goes to `AlertDialogCancel` when one is rendered.

Accepts every prop of the Radix `AlertDialog.Content` primitive (from `@radix-ui/react-alert-dialog`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |
| `forceMount` | `true` | No | - | Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries. |
| `onEscapeKeyDown` | `(event: KeyboardEvent) => void` | No | - | Event handler called when the escape key is down. Can be prevented. |
| `onFocusOutside` | `(event: FocusOutsideEvent) => void` | No | - | Event handler called when the focus moves outside of the `DismissableLayer`. Can be prevented. |
| `onOpenAutoFocus` | `(event: Event) => void` | No | - | Event handler called when auto-focusing on open. Can be prevented. |
| `onCloseAutoFocus` | `(event: Event) => void` | No | - | Event handler called when auto-focusing on close. Can be prevented. |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `AlertDialogTitle`

Renders `<h2>` with the class `ds-dialog-title`. Required. The dialog's heading. Without it, the dialog has no accessible name. It can also sit directly in `AlertDialogContent`. Names `AlertDialogContent` (`aria-labelledby`).

Accepts every prop of `AlertDialogTitleProps` (from `@radix-ui/react-alert-dialog`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `AlertDialogDescription`

Renders `<p>` with the class `ds-dialog-description`. Required. The consequence, in plain words. Radix logs a warning without it, and `aria-describedby={undefined}` does not silence it. It can also sit directly in `AlertDialogContent`. Describes `AlertDialogContent` (`aria-describedby`).

Accepts every prop of `AlertDialogDescriptionProps` (from `@radix-ui/react-alert-dialog`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `AlertDialogHeader`

Renders `<div>` with the class `ds-dialog-header`. Optional. Holds the title and description in a sectioned dialog.

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

### `AlertDialogBody`

Renders `<div>` with the class `ds-dialog-body`. Optional. The middle of a sectioned dialog. As a direct child of `AlertDialogContent`, it is the only part that scrolls.

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

### `AlertDialogFooter`

Renders `<div>` with the class `ds-dialog-footer`. End-aligned, wrapping row for the actions.

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).
<!-- MARKDOWN-AUTO-DOCS:END -->

Notes:

- `AlertDialogContent` renders the portal and overlay for you. Render no `Portal` or overlay of your own.
- `className` and `ref` on `AlertDialogContent` reach the panel `<div>`. `className` on `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogHeader`, `AlertDialogBody` and `AlertDialogFooter` reaches that element.
- `AlertDialogContent` has no `size` or `placement` prop. The panel uses the `md` width of [Dialog](./Dialog.md) (512px, capped at the viewport less a 16px gutter on each side).

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/AlertDialog.types.generated.md) -->
<!-- The below content is automatically added from ./generated/AlertDialog.types.generated.md -->
_`AlertDialog` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Controlled and uncontrolled

Without `open`, the dialog manages its own state. `AlertDialogTrigger` opens it. With `open`, you own the state. `onOpenChange` reports every close request.

If a row action or shortcut opens the dialog, drive `open` yourself and omit the trigger:

```tsx
const [target, setTarget] = useState<string | null>(null);

<AlertDialog
	open={target !== null}
	onOpenChange={(open) => !open && setTarget(null)}
>
	<AlertDialogContent>{/* … */}</AlertDialogContent>
</AlertDialog>;
```

`AlertDialogAction` and `AlertDialogCancel` both close the dialog. Escape also closes it. A click outside the panel does not.

## Accessibility

- Always render `AlertDialogTitle`. Radix points `aria-labelledby` at it. If you omit it, Radix logs a `console.error`. The dialog then has no accessible name.
- Always render `AlertDialogDescription`. Without it, Radix logs a `console.warn`. Passing `aria-describedby={undefined}` does not silence it.
- When one is rendered, Radix focuses `AlertDialogCancel` on open. Enter then picks the safe answer. Keep initial focus off the destructive action.
- Focus stays inside the panel while the dialog is open. Escape closes it.
- On close, focus returns to the element that had focus when the dialog opened, for example the button that set the open state. If that element is gone, focus goes to `AlertDialogTrigger`. If you unmount both (for example, the row that opened the dialog), focus falls to the document body.
- Radix hides the rest of the page from assistive technology while the dialog is open.
- Label actions with verbs ("Delete", "Discard changes"), not "OK". A screen-reader user then knows what they agreed to.
