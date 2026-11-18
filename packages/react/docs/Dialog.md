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
} from "@servicenow/ui-react/Dialog";
```

## When to use

- For a short task that shouldn't lose the user's place — add a work note,
  reassign, pick a template.
- For detail that would swamp the page inline.
- As a side sheet, with `placement="end"`: a full-height panel at the inline
  end for a list or detail the user checks without leaving the page, such as
  a record's activity. `size` sets its width.

Use [AlertDialog](./AlertDialog.md) to confirm something destructive; that one
can't be dismissed by accident. Use a [Popover](./Popover.md) for a small,
non-modal editor attached to a control.

A dialog blocks the page. If the task involves more than a handful of fields, a
route is kinder than a modal.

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
import { Field, Input } from "@servicenow/ui-react/Input";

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
| `hideCloseButton` | `boolean` | No | `false` | Hide the built-in "✕" close button in the corner. Set only when the dialog offers another way out — Escape and the overlay click still work. |
| `size` | `DialogSize` | No | `"md"` | Width. Never wider than the viewport less a 16px gutter each side. |
| `placement` | `DialogPlacement` | No | `"center"` | `"end"` docks the dialog as a full-height side sheet at the inline end (right in LTR, left in RTL); `size` sets its width. |

### `DialogTitle`

Accepts every prop of `DialogTitleProps` (from `@radix-ui/react-dialog`).

### `DialogDescription`

Accepts every prop of `DialogDescriptionProps` (from `@radix-ui/react-dialog`).

### `DialogHeader`

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

### `DialogBody`

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

### `DialogFooter`

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Dialog.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Dialog.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `DialogSize` | `'sm' \| 'md' \| 'lg' \| 'xl'` | Dialog width: sm 300px, md 512px, lg 800px, xl 1140px. |
| `DialogPlacement` | `'center' \| 'end'` | Where the dialog sits: centered, or a full-height sheet at the inline end. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Parts

| Part | What it does |
| --- | --- |
| `Dialog` | Root. Owns `open` / `onOpenChange`, or works uncontrolled with a trigger. |
| `DialogTrigger` | Opens it. Use `asChild` to keep your own button. |
| `DialogContent` | The panel, portaled over a modal overlay. Adds the ✕ close button. |
| `DialogTitle` | Required — names the dialog for assistive technology. |
| `DialogDescription` | Optional supporting line. |
| `DialogHeader` | Optional `<div>` holding the title and description in a sectioned dialog. Pair it with `DialogBody` so the header and footer stay put while the body scrolls. |
| `DialogBody` | Optional `<div>`: the scrolling middle section of a sectioned dialog. |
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

## Hiding the close button

`hideCloseButton` defaults to `false`. Set it only when the dialog offers
another obvious way out; Escape and the overlay click keep working either way, so
this is about the visible affordance, not about trapping the user.

```tsx
<DialogContent hideCloseButton>…</DialogContent>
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
