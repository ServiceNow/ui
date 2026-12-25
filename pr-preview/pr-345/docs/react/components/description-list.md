# DescriptionList (/ui/pr-preview/pr-345/docs/react/components/description-list)

Renders a semantic `<dl>`. Each `DescriptionListItem` renders a `<div>` that holds one `<dt>` and one `<dd>`.

## When to use [#when-to-use]

- To show the fields of a record that the user can't edit here: floor, zone, assigned to.
- To show a short summary next to a list, a map, or a form.

If the user can edit the values, use [NowForm](/ui/pr-preview/pr-345/docs/react/components/now-form) or an [Input](/ui/pr-preview/pr-345/docs/react/components/input) in a `Field`. To show one resolved value in the shape of an input, inside a form, use [ReadOnlyValue](/ui/pr-preview/pr-345/docs/react/components/read-only-value).

## Basic usage [#basic-usage]

<ComponentPreview playground="DescriptionList">
```tsx
import {
	DescriptionList,
	DescriptionListItem,
} from "@servicenow/ui-react/DescriptionList";

export default function Example() {
	return (
		<DescriptionList>
			<DescriptionListItem label="Floor">2</DescriptionListItem>
			<DescriptionListItem label="Zone">North</DescriptionListItem>
			<DescriptionListItem label="Features">
				Monitor, standing desk
			</DescriptionListItem>
			<DescriptionListItem label="Booked by" />
		</DescriptionList>
	);
}
```
</ComponentPreview>

## Anatomy [#anatomy]

<AnatomyDiagram />

```text
<DescriptionList>
  <DescriptionListItem />
```

Each part merges your `className` after its own class and spreads the remaining props onto its element. No part declares `ref`, so TypeScript rejects it. To measure a part, wrap it in an element you own.

## Props [#props]

### `DescriptionList` [#descriptionlist]

Renders `<dl>` with the class `ds-description-list`. The list. `horizontal` lines every label up in one column, as wide as the longest label, up to 40% of the list. `stacked` puts each label above its value.

Also accepts every prop of `React.HTMLAttributes<HTMLDListElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `layout` | `DescriptionListLayout` | No | `"horizontal"` | Where each label sits relative to its value. |

### `DescriptionListItem` [#descriptionlistitem]

Renders `<div>` with the class `ds-description-list__item`. One pair. Renders `label` in a `<dt>` and `children` in a `<dd>`. An empty value renders as an em dash.

Also accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `React.ReactNode` | Yes | - | The term, rendered in a `<dt>`. |
| `children` | `React.ReactNode` | No | - | The value, rendered in a `<dd>`. Empty renders as an em dash. |

## Types [#types]

| Type | Definition | Description |
| --- | --- | --- |
| `DescriptionListLayout` | `'horizontal' \| 'stacked'` | `horizontal` puts each label beside its value; `stacked` puts it above. |

## Layouts [#layouts]

| `layout` | Use it when |
| --- | --- |
| `horizontal` (default) | The container is wide enough for a label column and a value column. The label column is as wide as the longest label, up to 40% of the list. A longer label wraps. |
| `stacked` | The container is narrow, for example a side panel or a popover. Each label sits above its value, in a smaller font. |

Long values wrap inside the value column, so the list stays inside its container.

## Empty values [#empty-values]

A value renders as an em dash (`—`) when `children` is `undefined`, `null`, a boolean, a blank string, or an array that holds only these. `0` renders as `0`. [ReadOnlyValue](/ui/pr-preview/pr-345/docs/react/components/read-only-value) also shows an em dash for a blank string.

## Accessibility [#accessibility]

- Screen readers announce the `<dl>` as a list, each `<dt>` as a term and each `<dd>` as its definition.
- Put only `DescriptionListItem` in a `DescriptionList`. Other elements make the `<dl>` invalid HTML.
- The labels are plain text, not headings. If the list needs a title, put a [Heading](/ui/pr-preview/pr-345/docs/react/components/heading) before it.