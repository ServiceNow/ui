# Dialog

A modal panel over the page, for a focused task.

```ts
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogTitle,
	DialogTrigger,
} from "@servicenow/react-components/Dialog";
```

## When to use

- For a short task that shouldn't lose the user's place — add a work note,
  reassign, pick a template.
- For detail that would swamp the page inline.

Use [AlertDialog](./AlertDialog.md) to confirm something destructive; that one
can't be dismissed by accident. Use a [Popover](./Popover.md) for a small,
non-modal editor attached to a control.

A dialog blocks the page. If the task involves more than a handful of fields, a
route is kinder than a modal.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Dialog.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Dialog.example.tsx -->
```tsx
import { Button } from "@servicenow/react-components/Button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogTitle,
	DialogTrigger,
} from "@servicenow/react-components/Dialog";
import { Field, Input } from "@servicenow/react-components/Input";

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
					<Input id="note" placeholder="What changed?" />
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

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Dialog.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Dialog.props.generated.md -->
### `Dialog`

Accepts every prop of `DialogProps` (from `@radix-ui/react-dialog`).

### `DialogTrigger`

Accepts every prop of `DialogTriggerProps` (from `@radix-ui/react-dialog`).

### `DialogClose`

Accepts every prop of `DialogCloseProps` (from `@radix-ui/react-dialog`).

### `DialogContent`

Also accepts every prop of the Radix `Dialog.Content` primitive (from `@radix-ui/react-dialog`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `showCloseButton` | `boolean` | No | `true` | Render the built-in "✕" close button in the corner. Turn off only when the dialog offers another way out — Escape and the overlay click still work. |

### `DialogTitle`

Accepts every prop of `DialogTitleProps` (from `@radix-ui/react-dialog`).

### `DialogDescription`

Accepts every prop of `DialogDescriptionProps` (from `@radix-ui/react-dialog`).

### `DialogFooter`

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Dialog.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Dialog.types.generated.md -->
_`Dialog` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Parts

| Part | What it does |
| --- | --- |
| `Dialog` | Root. Owns `open` / `onOpenChange`, or works uncontrolled with a trigger. |
| `DialogTrigger` | Opens it. Use `asChild` to keep your own button. |
| `DialogContent` | The panel, portaled over a modal overlay. Adds the ✕ close button. |
| `DialogTitle` | Required — names the dialog for assistive technology. |
| `DialogDescription` | Optional supporting line. |
| `DialogFooter` | Right-aligned action row. |
| `DialogClose` | Closes it. Wrap your button with `asChild`. |

## Controlling it

Drive `open` yourself when something other than a trigger opens the dialog:

```tsx
const [open, setOpen] = useState(false);

<Dialog open={open} onOpenChange={setOpen}>
	<DialogContent>…</DialogContent>
</Dialog>;
```

`onOpenChange` fires for every close path — the ✕, Escape, a click on the
overlay, and `DialogClose` — so unsaved-changes checks belong there rather than on
individual buttons.

## Keeping the close button

`showCloseButton` defaults to `true`. Turn it off only when the dialog offers
another obvious way out; Escape and the overlay click keep working either way, so
this is about the visible affordance, not about trapping the user.

```tsx
<DialogContent showCloseButton={false}>…</DialogContent>
```

## Accessibility

- `DialogTitle` is not optional — it's what `aria-labelledby` points at.
- Focus moves into the panel on open, is trapped while open, and returns to the
  trigger on close. Keep the trigger mounted so focus has somewhere to land.
- The panel is portaled to `<body>`, so it can't be clipped by an
  `overflow: hidden` ancestor. That also means it escapes any ancestor with
  `aria-hidden` — don't rely on DOM position for hiding.
- Long content should scroll inside the panel, not the page. Give `DialogContent`
  a `maxHeight` and put a [ScrollArea](./ScrollArea.md) around the body.
