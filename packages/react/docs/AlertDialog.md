# AlertDialog

A modal that interrupts to confirm something consequential.

```ts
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
```

## When to use

- To confirm a destructive or irreversible action — delete, discard, overwrite.
- To make the user acknowledge a consequence before it happens.

Use [Dialog](./Dialog.md) for anything else. The difference is deliberate: an
alert dialog can't be dismissed by clicking the overlay and has no close button,
so the user has to choose. That's right for "delete this record?" and wrong for
"add a work note".

If you're confirming a [NowForm](./NowForm.md) action, you don't need
this component — set `confirm` on the action and the form renders the dialog for
you.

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

export default function Example() {
	return (
		<AlertDialog>
			<AlertDialogTrigger asChild>
				<Button variant="negative">Delete incident</Button>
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
						<Button variant="primary" onClick={() => console.log("deleted")}>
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

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/AlertDialog.props.generated.md) -->
<!-- The below content is automatically added from ./generated/AlertDialog.props.generated.md -->
### `AlertDialog`

Accepts every prop of `AlertDialogProps` (from `@radix-ui/react-alert-dialog`).

### `AlertDialogTrigger`

Accepts every prop of `AlertDialogTriggerProps` (from `@radix-ui/react-alert-dialog`).

### `AlertDialogAction`

Accepts every prop of `AlertDialogActionProps` (from `@radix-ui/react-alert-dialog`).

### `AlertDialogCancel`

Accepts every prop of `AlertDialogCancelProps` (from `@radix-ui/react-alert-dialog`).

### `AlertDialogContent`

The dialog panel, portaled over a modal overlay. Unlike `DialogContent` it has no close button and cannot be dismissed by clicking the overlay — the user must pick `AlertDialogAction` or `AlertDialogCancel`.

Accepts every prop of the Radix `AlertDialog.Content` primitive (from `@radix-ui/react-alert-dialog`).

### `AlertDialogTitle`

Accepts every prop of `AlertDialogTitleProps` (from `@radix-ui/react-alert-dialog`).

### `AlertDialogDescription`

Accepts every prop of `AlertDialogDescriptionProps` (from `@radix-ui/react-alert-dialog`).

### `AlertDialogHeader`

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

### `AlertDialogBody`

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

### `AlertDialogFooter`

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/AlertDialog.types.generated.md) -->
<!-- The below content is automatically added from ./generated/AlertDialog.types.generated.md -->
_`AlertDialog` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Parts

| Part | What it does |
| --- | --- |
| `AlertDialog` | Root. Owns `open` / `onOpenChange`, or works uncontrolled with a trigger. |
| `AlertDialogTrigger` | Opens the dialog. Use `asChild` to keep your own button. |
| `AlertDialogContent` | The panel, portaled over a modal overlay. |
| `AlertDialogTitle` | Required — names the dialog for assistive technology. |
| `AlertDialogDescription` | The consequence, in plain words. |
| `AlertDialogHeader` | Optional `<div>` holding the title and description in a sectioned dialog. Pair it with `AlertDialogBody` so the header and footer stay put while the body scrolls. |
| `AlertDialogBody` | Optional `<div>`: the scrolling middle section of a sectioned dialog. |
| `AlertDialogFooter` | Right-aligned row for the two actions. |
| `AlertDialogAction` | Confirms and closes. Wrap your button with `asChild`. |
| `AlertDialogCancel` | Dismisses and closes. Receives focus when the dialog opens. |

## Controlling it

Without a trigger, drive `open` yourself — the usual shape when the dialog is
opened by a row action or a keyboard shortcut:

```tsx
const [target, setTarget] = useState<string | null>(null);

<AlertDialog open={target !== null} onOpenChange={(open) => !open && setTarget(null)}>
	<AlertDialogContent>…</AlertDialogContent>
</AlertDialog>;
```

## Accessibility

- `AlertDialogTitle` is not optional. Radix points `aria-labelledby` at it; with
  no title the dialog announces as an unnamed group.
- `AlertDialogCancel` takes initial focus, so Enter is the safe answer and Escape
  cancels. Don't move initial focus onto the destructive action.
- Write labels as verbs — "Delete", "Discard changes" — not "OK". "OK" tells a
  screen-reader user nothing about what they just agreed to.
- Focus returns to the trigger on close, so keep the trigger mounted; unmounting
  the row that opened the dialog drops focus to the document body.
