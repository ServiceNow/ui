# SidePanel

A non-modal details pane beside the main content, with a header, a scrolling
body, and an empty state. The page stays interactive while the panel shows.

## When to use

- To show the details of the item that the user selected in the main content,
  such as a desk on a floor plan or a row in a list.
- When the user must keep the main content in view and usable while they read
  the details.

For a focused task that must block the page, use a [Dialog](./Dialog.md). A
`Dialog` with `placement="end"` looks like a side panel. It is modal: it
adds an overlay and traps focus.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/SidePanel.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/SidePanel.example.tsx -->
```tsx
import { Button } from "@servicenow/ui-react/Button";
import { CursorArrowIcon } from "@servicenow/ui-react/icons";
import {
	SidePanel,
	SidePanelBody,
	SidePanelClose,
	SidePanelEmpty,
	SidePanelHeader,
	SidePanelTitle,
} from "@servicenow/ui-react/SidePanel";
import { useRef, useState } from "react";

const desks = [
	{ id: "A-101", zone: "Quiet zone", monitor: "Dual 27-inch" },
	{ id: "A-102", zone: "Quiet zone", monitor: "Single 24-inch" },
	{ id: "B-201", zone: "Team area", monitor: "Dual 24-inch" },
];

export default function Example() {
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const selected = desks.find((desk) => desk.id === selectedId);
	const deskButtons = useRef(new Map<string, HTMLButtonElement>());

	function closePanel() {
		if (selectedId) deskButtons.current.get(selectedId)?.focus();
		setSelectedId(null);
	}

	return (
		<div
			style={{
				display: "flex",
				flexWrap: "wrap",
				minHeight: 320,
				border: "1px solid var(--ds-border-subtle)",
				borderRadius: 12,
				overflow: "hidden",
			}}
		>
			<main style={{ flex: 1, padding: 16, display: "flex", gap: 8 }}>
				{desks.map((desk) => (
					<Button
						key={desk.id}
						ref={(node) => {
							if (node) deskButtons.current.set(desk.id, node);
							else deskButtons.current.delete(desk.id);
						}}
						variant={desk.id === selectedId ? "primary" : "secondary"}
						aria-pressed={desk.id === selectedId}
						onClick={() => setSelectedId(desk.id)}
					>
						{desk.id}
					</Button>
				))}
			</main>

			<SidePanel aria-label="Desk details">
				{selected ? (
					<>
						<SidePanelHeader>
							<SidePanelTitle>Desk {selected.id}</SidePanelTitle>
							<SidePanelClose onClick={closePanel} />
						</SidePanelHeader>
						<SidePanelBody>
							<p>{selected.zone}</p>
							<p>{selected.monitor}</p>
						</SidePanelBody>
					</>
				) : (
					<SidePanelEmpty
						icon={<CursorArrowIcon />}
						title="Select a desk to see its details"
					>
						<p>Pick a desk on the floor plan.</p>
					</SidePanelEmpty>
				)}
			</SidePanel>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Anatomy

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/SidePanel.anatomy.generated.md) -->
<!-- The below content is automatically added from ./generated/SidePanel.anatomy.generated.md -->
![SidePanel anatomy: SidePanel, SidePanelHeader, SidePanelTitle, SidePanelClose, SidePanelBody, SidePanelEmpty](./anatomy/SidePanel.svg)

```text
<SidePanel>
  <SidePanelHeader>       optional
    <SidePanelTitle />    optional
    <SidePanelClose />    optional
  <SidePanelBody />       optional
  <SidePanelEmpty />      optional
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/SidePanel.props.generated.md) -->
<!-- The below content is automatically added from ./generated/SidePanel.props.generated.md -->
### `SidePanel`

Renders `<aside>` with the class `ds-side-panel`. The pane, a complementary landmark. Name it with `aria-label` or `aria-labelledby`. Put it in a flex row after the main content.

Accepts every prop of `React.HTMLAttributes<HTMLElement>` (from `@types/react`).

### `SidePanelHeader`

Renders `<div>` with the class `ds-side-panel__header`. Optional. Flex row for the title and close button. It stays in place while the body scrolls.

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

### `SidePanelTitle`

Renders `<h2>` with the class `ds-side-panel__title`. Optional. Always an `<h2>`. If that breaks the page's heading order, put your own `Heading` inside `SidePanelHeader` instead.

Accepts every prop of `React.HTMLAttributes<HTMLHeadingElement>` (from `@types/react`).

### `SidePanelClose`

Renders `<button>` with the class `ds-side-panel__close`. Optional. Icon button labelled "Close". It does not close anything by itself, so set `onClick`.

Accepts every prop of `React.ButtonHTMLAttributes<HTMLButtonElement>` (from `@types/react`).

### `SidePanelBody`

Renders `<div>` with the class `ds-side-panel__body`. Optional. Main content. It scrolls when the panel has a bounded height.

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

### `SidePanelEmpty`

Renders `<div>` with the class `ds-side-panel__empty`. Optional. The state when nothing is selected. Render it in place of the header and body.

Also accepts every prop of `Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>` (from `typescript`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `icon` | `React.ReactNode` | No | - | Decorative icon above the title. |
| `title` | `React.ReactNode` | Yes | - | The message, such as "Select a desk to see its details". |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/SidePanel.types.generated.md) -->
<!-- The below content is automatically added from ./generated/SidePanel.types.generated.md -->
_`SidePanel` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Layout

`SidePanel` does not position itself. Put it in a flex row after the main
content. The panel keeps its width (`flex: none`) and the main content takes the
remaining space. The panel fills the height of the row. If the header and the
body do not fit in that height, the whole panel scrolls.

The default width is 22.5rem. To change it, set the `--ds-side-panel-width`
custom property on the panel or on an ancestor.

## Open and close

The panel has no `open` state. Render the parts that match your state: the
header and body when an item is selected, `SidePanelEmpty` when none is. To
remove the panel, stop rendering it.

`SidePanelClose` does not close anything by itself. Set `onClick` to clear your
selection.

## Accessibility

- `SidePanel` renders `<aside>`, a complementary landmark. Give it a name with
  `aria-label`, or with `aria-labelledby` and the `id` of `SidePanelTitle`.
- The panel does not move focus, trap focus, or close on Escape. If the user
  opens it from a control, focus stays on that control.
- `SidePanelTitle` always renders `<h2>`. If that breaks the heading order of
  the page, put your own [Heading](./Heading.md) inside `SidePanelHeader`.
- The icon of `SidePanelEmpty` has `aria-hidden`. The title carries the message.
- Some browsers do not put a scroll container in the tab order.
  `SidePanelBody` and `SidePanelEmpty` scroll when their content does not fit.
  If one of them can overflow and has no focusable content, keyboard users
  cannot scroll it. To let them scroll it, set `tabIndex={0}`, `role="region"`,
  and `aria-label` on that part. Do this only for a part that can overflow, so
  that other panels do not get an extra tab stop.
