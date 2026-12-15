# Tabs

Alternative views of the same subject, one visible at a time.

Wraps the Radix `Tabs` primitive. `TabsList` renders `role="tablist"`, each `TabsTrigger` a `<button role="tab">`, and each `TabsContent` a `<div role="tabpanel">`.

## When to use

- Peer views of one record: Details, Work notes, Related records.

If the user may want several sections open at once, use an
[Accordion](./Accordion.md). Tabs let users open panels in any order, which
suits peer views and not steps in a sequence. If the tabs no longer fit in one
row, use a [Select](./Select.md) or side navigation.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Tabs.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Tabs.example.tsx -->
```tsx
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "@servicenow/ui-react/Tabs";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 24 }}>
			<Tabs defaultValue="details">
				<TabsList>
					<TabsTrigger value="details">Details</TabsTrigger>
					<TabsTrigger value="notes">Work notes</TabsTrigger>
					<TabsTrigger value="related">Related records</TabsTrigger>
					<TabsTrigger value="audit" disabled>
						Audit
					</TabsTrigger>
				</TabsList>

				<TabsContent value="details">
					<p>VPN drops every few minutes from the Munich office.</p>
				</TabsContent>
				<TabsContent value="notes">
					<p>Escalated after the second callback.</p>
				</TabsContent>
				<TabsContent value="related">
					<p>No related records.</p>
				</TabsContent>
				<TabsContent value="audit">
					<p>Audit history is unavailable.</p>
				</TabsContent>
			</Tabs>

			{/* `orientation="vertical"` stacks the triggers beside the panels.
			    Up and Down arrows then move between tabs. */}
			<Tabs defaultValue="general" orientation="vertical">
				<TabsList aria-label="Settings sections">
					<TabsTrigger value="general">General</TabsTrigger>
					<TabsTrigger value="notifications">Notifications</TabsTrigger>
				</TabsList>
				<TabsContent value="general">
					<p>Name, timezone, and language.</p>
				</TabsContent>
				<TabsContent value="notifications">
					<p>Email and push preferences.</p>
				</TabsContent>
			</Tabs>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Anatomy

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Tabs.anatomy.generated.md) -->
<!-- The below content is automatically added from ./generated/Tabs.anatomy.generated.md -->
![Tabs anatomy: Tabs, TabsList, TabsTrigger, TabsContent](./anatomy/Tabs.svg)

```text
<Tabs>
  <TabsList>           required
    <TabsTrigger />    required · names TabsContent (aria-labelledby)
  <TabsContent />      required · controlled by TabsTrigger (aria-controls)
```
<!-- MARKDOWN-AUTO-DOCS:END -->

Each `TabsTrigger` pairs with the `TabsContent` that has the same `value`:

```tsx
<Tabs defaultValue="details">
	<TabsList>
		<TabsTrigger value="details">Details</TabsTrigger>
	</TabsList>
	<TabsContent value="details">…</TabsContent>
</Tabs>
```

`className`, `ref`, and other props go onto the element each part renders.
`TabsList` does not pass `size` to the DOM.

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Tabs.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Tabs.props.generated.md -->
### `Tabs`

Renders `<div>` with the class `ds-tabs`. Root. Holds the selected value. With neither `value` nor `defaultValue`, no panel shows. `orientation="vertical"` lays the list out at the side.

Accepts every prop of `TabsProps` (from `@radix-ui/react-tabs`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `defaultValue` | `string` | No | - | The value of the tab to select by default, if uncontrolled |
| `dir` | `"ltr" \| "rtl"` | No | - | The direction of navigation between toolbar items. |
| `asChild` | `boolean` | No | - |  |
| `value` | `string` | No | - | The value for the selected tab, if controlled |
| `onValueChange` | `(value: string) => void` | No | - | A function called when a new tab is selected |
| `orientation` | `"horizontal" \| "vertical"` | No | - | The orientation the tabs are layed out. Mainly so arrow navigation is done accordingly (left & right vs. up & down) |
| `activationMode` | `"manual" \| "automatic"` | No | - | Whether a tab is activated automatically or manually. |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `TabsList`

Renders `<div role="tablist">` with the class `ds-tabs-list`. Required. Holds the triggers. `size` adds `ds-tabs-list--<size>` and sets the tab height: xs 24, sm 32, md 40 (default), lg 48 px. `loop={false}` stops arrow keys from wrapping.

Also accepts every prop of the Radix `Tabs.List` primitive (from `@radix-ui/react-tabs`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `size` | `TabsSize` | No | `"md"` | Height/padding scale of the tabs in this list. |
| `asChild` | `boolean` | No | - |  |
| `loop` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `TabsTrigger`

Renders `<button role="tab">` with the class `ds-tabs-trigger`. Required. One per tab. Its `value` pairs it with the `TabsContent` that has the same `value`. A disabled tab gets `data-disabled`, and arrow keys skip it. Names `TabsContent` (`aria-labelledby`).

Accepts every prop of `TabsTriggerProps` (from `@radix-ui/react-tabs`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |
| `value` | `string` | Yes | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `TabsContent`

Renders `<div role="tabpanel">` with the class `ds-tabs-content`. Required. One per tab, matched to its trigger by `value`. An inactive panel keeps its empty `<div hidden>` and unmounts its children. `forceMount` keeps the children mounted and shows every panel, unless you pass `hidden`. The panel has `tabIndex={0}` and no focus style. Controlled by `TabsTrigger` (`aria-controls`).

Accepts every prop of `TabsContentProps` (from `@radix-ui/react-tabs`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |
| `value` | `string` | Yes | - |  |
| `forceMount` | `true` | No | - | Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries. |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Tabs.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Tabs.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `TabsSize` | `'xs' \| 'sm' \| 'md' \| 'lg'` | Tab height scale: xs 24, sm 32, md 40, lg 48px. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Controlled and uncontrolled

`value` is a `string` matching a trigger's `value`. If you pass `value`, update it
from `onValueChange(value: string)`. If you omit it, the tabs are uncontrolled
and start at `defaultValue`.

With neither `value` nor `defaultValue`, Radix selects no tab and shows no panel.
Always set one.

If the tab belongs in the URL, control the value. A link can then open a specific
tab, and a reload keeps it:

```tsx
<Tabs value={tab} onValueChange={(next) => setSearchParams({ tab: next })}>
```

## Orientation and activation

| Prop (on `Tabs`) | Values | Default | Effect |
| --- | --- | --- | --- |
| `orientation` | `"horizontal"`, `"vertical"` | `"horizontal"` | Sets `data-orientation` and `aria-orientation`. The styled entry lays out a side list when `"vertical"`. Arrow keys switch to Up/Down. |
| `activationMode` | `"automatic"`, `"manual"` | `"automatic"` | `"automatic"` selects a tab when it receives focus. `"manual"` moves focus only, and `Enter` or `Space` selects. |
| `dir` | `"ltr"`, `"rtl"` | inherited | Reverses the left and right arrows for `"rtl"`. |

If selecting a tab is expensive (a network fetch), use `activationMode="manual"`.
Arrow keys then move focus without selecting a tab.

A click selects on `mousedown`, not `click`.

## Mounting behavior

`TabsContent` unmounts an inactive panel's children. The empty
`<div role="tabpanel" hidden>` stays in the DOM. The children's state resets when
the user returns. To keep an in-progress form or a
scroll position, set `forceMount` and hide the inactive panel yourself:

```tsx
<TabsContent value="notes" forceMount hidden={tab !== "notes"}>
```

With `forceMount` alone, every panel stays visible, because Radix then sets
`hidden` to `false` for all of them. Your `hidden` prop overrides that.
`forceMount` on every panel also loads every panel's data up front.

## Accessibility

Each trigger sets `aria-selected` and `aria-controls`. Each panel sets
`aria-labelledby` and `tabIndex={0}`.

| Key | Behavior |
| --- | --- |
| `Tab` | Moves into the tablist at the selected tab (the only tab stop), then to the active panel. It does not move between tabs. |
| `ArrowRight` / `ArrowLeft` | Next or previous enabled tab. Wraps at the ends. In `orientation="vertical"` use `ArrowDown` / `ArrowUp`. |
| `Home` / `End` | First or last enabled tab. `PageUp` and `PageDown` do the same. |
| `Enter` / `Space` | Selects the focused tab. Needed only with `activationMode="manual"`. |

Set `loop={false}` on `TabsList` to stop wrapping.

- Keep trigger labels short and distinct. Assistive technology reads them as a
  set: "Details", "Notes", "Related" works, but "More information" twice does not.
- Radix unmounts the children of inactive panels. Find-in-page and assistive
  technology can't reach them. Don't put required content only in a non-default tab.
- A disabled tab gets the `disabled` attribute and `data-disabled`, and arrow keys skip it. If a tab is
  empty rather than forbidden, keep it enabled and explain the emptiness in its panel.

## Caveats

- A horizontal `TabsList` scrolls sideways when its tabs don't fit, and tab
  labels stay on one line. There are no scroll buttons or overflow menu. The
  focus ring of a horizontal tab is drawn inside the tab, so the scrolling list
  doesn't clip it.
- If you wrap `Tabs` in your own element inside a grid or flex container, give
  that element `min-width: 0`, or it grows to fit every tab instead of letting
  the list scroll.
- The tab panel has `tabIndex={0}`, so keyboard users can reach it.
  `ds-tabs-content` sets `outline: none` and defines no focus style. A focused
  panel shows no ring. If you need one, add a `:focus-visible` rule for
  `.ds-tabs-content`.
