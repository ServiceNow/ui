# Accordion

Stacked sections that expand and collapse.

Wraps the Radix `Accordion` primitive. The root renders a `<div class="ds-accordion">`, and each trigger renders inside an `<h3>` header.

## When to use

- To split a long form or record view into sections the user opens as needed.
- To hide secondary detail (related records, history) behind a heading.

If the sections are alternatives and only one should ever be visible, use
[Tabs](./Tabs.md). Use an accordion when several sections can be open at once
or the content stacks naturally.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Accordion.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Accordion.example.tsx -->
```tsx
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@servicenow/ui-react/Accordion";

export default function Example() {
	return (
		<Accordion type="single" collapsible defaultValue="details">
			<AccordionItem value="details">
				<AccordionTrigger>Details</AccordionTrigger>
				<AccordionContent>
					<p>Opened by Abel Tuter on 3 March, assigned to Network.</p>
				</AccordionContent>
			</AccordionItem>

			<AccordionItem value="notes">
				<AccordionTrigger>Work notes</AccordionTrigger>
				<AccordionContent>
					<p>Escalated after the second callback.</p>
				</AccordionContent>
			</AccordionItem>

			<AccordionItem value="related" disabled>
				<AccordionTrigger>Related records (Disabled)</AccordionTrigger>
				<AccordionContent>
					<p>Nothing related.</p>
				</AccordionContent>
			</AccordionItem>
		</Accordion>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Anatomy

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Accordion.anatomy.generated.md) -->
<!-- The below content is automatically added from ./generated/Accordion.anatomy.generated.md -->
![Accordion anatomy: Accordion, AccordionItem, AccordionTrigger, AccordionContent](./anatomy/Accordion.svg)

```text
<Accordion>
  <AccordionItem>                                      required
    <AccordionTrigger>                                 required · names AccordionContent (aria-labelledby)
      <svg class="ds-accordion-trigger__chevron" />    rendered for you
    <AccordionContent>                                 required · controlled by AccordionTrigger (aria-controls)
      <div class="ds-accordion-content__inner" />      rendered for you
```
<!-- MARKDOWN-AUTO-DOCS:END -->

```tsx
<AccordionItem value="notes">
	<AccordionTrigger>Work notes</AccordionTrigger>
	<AccordionContent>…</AccordionContent>
</AccordionItem>
```

Set `disabled` on `Accordion` to disable every item, or on one `AccordionItem` to
disable that item. A disabled item sets `data-disabled`. Users cannot toggle it, and arrow keys skip it.

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Accordion.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Accordion.props.generated.md -->
### `Accordion`

Renders `<div>` with the class `ds-accordion`. Root. `type` is required: `"single"` keeps one item open, `"multiple"` allows any number. With `type="single"`, an open item closes only if `collapsible` is set. With neither `value` nor `defaultValue`, every item starts closed. `disabled` disables every item. `orientation` switches the arrow keys between up and down (the default) and left and right. A flex column with a gap between the items.

Accepts every prop of `AccordionSingleProps` and `AccordionMultipleProps` (from `@radix-ui/react-accordion`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `defaultValue` | `string \| string[]` | No | - | The value of the item whose content is expanded when the accordion is initially rendered. Use `defaultValue` if you do not need to control the state of an accordion. |
| `dir` | `"ltr" \| "rtl"` | No | - | The language read direction. |
| `asChild` | `boolean` | No | - |  |
| `type` | `"single" \| "multiple"` | Yes | - |  |
| `value` | `string \| string[]` | No | - | The controlled stateful value of the accordion item whose content is expanded. |
| `onValueChange` | `((value: string) => void) \| ((value: string[]) => void)` | No | - | The callback that fires when the state of the accordion changes. |
| `collapsible` | `boolean` | No | `false` | Whether an accordion item can be collapsed after it has been opened. |
| `disabled` | `boolean` | No | - | Whether or not an accordion is disabled from user interaction. |
| `orientation` | `"horizontal" \| "vertical"` | No | `vertical` | The layout in which the Accordion operates. |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `AccordionItem`

Renders `<div>` with the class `ds-accordion-item`. Required. One section. Its `value` must be unique, because the accordion tracks open items by it. A disabled item sets `data-disabled`, and arrow keys skip it.

Accepts every prop of `AccordionItemProps` (from `@radix-ui/react-accordion`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |
| `value` | `string` | Yes | - | A string value for the accordion item. All items within an accordion should use a unique value. |
| `disabled` | `boolean` | No | - | Whether or not an accordion item is disabled from user interaction. |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `AccordionTrigger`

Renders `<button>` with the class `ds-accordion-trigger`. Required. The heading button. It renders inside an `<h3 class="ds-accordion-header">`. Pass only the heading text as `children`, which it wraps in a `<span>`. `className`, `ref`, and other props go to the `<button>`, not the `<h3>`. Names `AccordionContent` (`aria-labelledby`).

Accepts every prop of `AccordionTriggerProps` (from `@radix-ui/react-accordion`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `AccordionContent`

Renders `<div role="region">` with the class `ds-accordion-content`. Required. The panel. A closed panel unmounts its children after the close animation and keeps an empty `<div hidden>`. Props go to this outer `<div>`, not the padded inner one. Controlled by `AccordionTrigger` (`aria-controls`).

Accepts every prop of `AccordionContentProps` (from `@radix-ui/react-accordion`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |
| `forceMount` | `true` | No | - | Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries. |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Accordion.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Accordion.types.generated.md -->
_`Accordion` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Single vs. multiple

`type` is required and has no default. It sets both the behavior and the shape of `value`:

| `type` | `value` / `defaultValue` | `onValueChange` payload | Close behavior |
| --- | --- | --- | --- |
| `"single"` | `string` | `string`. `""` means all closed. | An open item can close only if `collapsible` is set. |
| `"multiple"` | `string[]` | `string[]` | Any item closes. `collapsible` is not needed. |

```tsx
{/* One open at a time. `collapsible` also allows all-closed. */}
<Accordion type="single" collapsible defaultValue="details">

{/* Any number open. `value` is an array. */}
<Accordion type="multiple" defaultValue={["details", "notes"]}>
```

TypeScript rejects an `Accordion` without `type`. Without it at runtime (for example,
from plain JavaScript), Radix renders a single accordion.

If `type="single"` has no `collapsible`, clicking the open trigger does nothing, and
that trigger gets `aria-disabled="true"`.

## Controlled and uncontrolled

If you pass `value`, the accordion is controlled: it changes only when you update
`value` from `onValueChange`. If you omit `value`, the accordion manages its own
state and starts from `defaultValue`. With no `defaultValue`, every item starts closed.

```tsx
const [open, setOpen] = useState<string[]>(["details"]);

<Accordion type="multiple" value={open} onValueChange={setOpen}>
	{/* … */}
</Accordion>;
```

Every `AccordionItem` needs a unique `value`. The accordion tracks open items by it.

## Accessibility

Radix sets `aria-expanded` on each trigger, `aria-controls` while its panel is
open, and `role="region"` with `aria-labelledby` on each panel.

| Key | Behavior |
| --- | --- |
| `Enter` / `Space` | Toggles the focused trigger (native `<button>`). |
| `ArrowDown` / `ArrowUp` | Moves focus to the next or previous enabled trigger. Wraps at the ends. |
| `Home` / `End` | Moves focus to the first or last enabled trigger. |

Arrow keys follow `orientation`. With `orientation="horizontal"`, use
`ArrowRight` and `ArrowLeft` instead, and set `dir="rtl"` to reverse them.

You supply the trigger text. Make it meaningful on its own: "Work notes", not "More".

Radix unmounts the children of a closed panel after its close animation. The empty
`<div role="region">` stays in the DOM with `hidden`. Assistive technology and in-page
find cannot reach that content. Don't collapse anything the user must not miss.
