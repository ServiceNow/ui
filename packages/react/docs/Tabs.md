# Tabs

Alternative views of the same subject, one visible at a time.

```ts
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "@servicenow/nui-react/Tabs";
```

## When to use

- To split one record into peer views — Details, Work notes, Related records.

Use an [Accordion](./Accordion.md) when the sections aren't alternatives and the
user may want several open. Don't use tabs for steps in a sequence: tabs imply the
panels are independent, and a wizard needs to control the order.

Above about six tabs, the row wraps or scrolls and stops being scannable — a
[Select](./Select.md) or side navigation reads better at that point.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Tabs.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Tabs.example.tsx -->
```tsx
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "@servicenow/nui-react/Tabs";

export default function Example() {
	return (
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
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Tabs.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Tabs.props.generated.md -->
### `Tabs`

Accepts every prop of `TabsProps` (from `@radix-ui/react-tabs`).

### `TabsList`

Also accepts every prop of the Radix `Tabs.List` primitive (from `@radix-ui/react-tabs`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `size` | `TabsSize` | No | `"md"` | Height/padding scale of the tabs in this list. |

### `TabsTrigger`

Accepts every prop of `TabsTriggerProps` (from `@radix-ui/react-tabs`).

### `TabsContent`

Accepts every prop of `TabsContentProps` (from `@radix-ui/react-tabs`).
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Tabs.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Tabs.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `TabsSize` | `'xs' \| 'sm' \| 'md' \| 'lg'` | Tab height scale: xs 24, sm 32, md 40, lg 48px. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Wiring

Every `TabsTrigger` pairs with the `TabsContent` that has the same `value`:

```tsx
<Tabs defaultValue="details">
	<TabsList>
		<TabsTrigger value="details">Details</TabsTrigger>
	</TabsList>
	<TabsContent value="details">…</TabsContent>
</Tabs>
```

`value` / `onValueChange` make it controlled — which is what you want if the tab
belongs in the URL, so a link can open a specific one and reload keeps it:

```tsx
<Tabs value={tab} onValueChange={(next) => setSearchParams({ tab: next })}>
```

## Mounting behaviour

An inactive panel is unmounted by default, so its state resets when the user comes
back. To preserve it — an in-progress form, a scroll position — keep it mounted and
let the panel hide instead:

```tsx
<TabsContent value="notes" forceMount hidden={tab !== "notes"}>
```

Watch the cost: `forceMount` on every panel means every panel's data loads up
front.

## Accessibility

- Radix wires the `tablist`/`tab`/`tabpanel` roles, arrow-key movement, and
  Home/End. Tab moves out of the tablist to the active panel, not between tabs.
- Keep trigger labels short and distinct. They're read as a set, so "Details",
  "Notes", "Related" works; "More information" twice does not.
- A hidden panel is out of the accessibility tree and out of find-in-page. Don't
  bury anything required in a non-default tab.
- A disabled tab is announced as unavailable and skipped by arrow keys. If a tab is
  empty rather than forbidden, keep it enabled and explain the emptiness in the
  panel.
