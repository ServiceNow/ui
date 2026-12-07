# Avatar

A person's picture, with initials or an icon as the fallback.

Wraps Radix `Avatar.Root` and renders a `<span>`.

```ts
import { Avatar } from "@servicenow/ui-react/Avatar";
```

## When to use

- Beside a name: assignee, caller, work-note author.
- In a list of people, where the picture helps scanning.

For a status or category label that is not a person, use [Badge](./Badge.md).

An avatar is decoration next to a name, not a substitute for it. On its own it
identifies nobody.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Avatar.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Avatar.example.tsx -->
```tsx
import { Avatar } from "@servicenow/ui-react/Avatar";
import { PersonIcon } from "@servicenow/ui-react/icons";

export default function Example() {
	return (
		<div style={{ display: "flex", gap: 8, alignItems: "center" }}>
			{/* Image, with initials shown until it loads (or if it fails). */}
			<Avatar
				src="/api/now/attachment/8f2c/file"
				alt="Abel Tuter"
				fallback="AT"
			/>

			{/* No image, initials only. The name is beside it, so no alt text. */}
			<Avatar fallback="BB" size="sm" />
			<Avatar fallback="CC" size="lg" />

			{/* Unknown user. */}
			<Avatar fallback={<PersonIcon />} />
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Avatar.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Avatar.props.generated.md -->
Also accepts every prop of the Radix `Avatar.Root` primitive (from `@radix-ui/react-avatar`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `src` | `string` | No | - | Image URL. Omit to render only the `fallback`. |
| `alt` | `string` | No | `""` | Alt text for the image. Set `""` (the default) when the adjacent text already names the person, so screen readers don't announce it twice. |
| `fallback` | `React.ReactNode` | No | - | Shown until the image loads, and permanently if it fails or `src` is omitted. Typically initials or an icon. Appears after a 200 ms delay when `src` is set, and on the next tick otherwise. |
| `size` | `AvatarSize` | No | `"md"` | Diameter scale. |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Avatar.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Avatar.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `AvatarSize` | `'sm' \| 'md' \| 'lg'` | Avatar diameter scale. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Rendering

`Avatar` wraps Radix `Avatar.Root` and renders a `<span class="ds-avatar ds-avatar--{size}">`. `className`, `ref` (an `HTMLSpanElement`) and rest props go on that span. The `<img>` and the fallback `<span>` are its children.

| `size` | Diameter | Use |
| --- | --- | --- |
| `sm` | 24px | Dense lists, inline with body text. |
| `md` (default) | 40px | Default lists and headers. |
| `lg` | 48px | Profile headers and cards. |

## How the fallback works

Radix renders the `<img>` only after the browser has loaded the image. Until then, and permanently if loading fails, Radix shows the `fallback` instead. When the image loads, the fallback unmounts.

The fallback always waits for a timer before it appears. With a `src`, the delay is 200 ms. An image that loads within that time never flashes initials. Without a `src`, the delay is 0 ms: the fallback appears on the next tick, not during the first render.

If `src` changes, Radix reloads the image and shows the fallback again until the new image loads. An empty string for `src` counts as no image.

Set `fallback` so the avatar still shows something when `src` is missing or fails to load:

```tsx
<Avatar src={user.photo} alt={user.name} fallback={initials(user.name)} />
```

The styled CSS upper-cases `fallback` text (`text-transform: uppercase`). The unstyled entry does not do this.

## Accessibility

- If the person's name is already beside the avatar, leave `alt` as `""` (the default). Screen readers then announce the name once.
- If the avatar is the only identifier, set `alt` to the person's name. An author column with no visible name is an example.
- `alt` applies only to the image. Screen readers announce fallback text as ordinary text. An icon fallback announces nothing unless the icon has its own label. For an icon fallback that must carry identity, add visually hidden text next to the avatar.
- `Avatar` is not interactive. To make one clickable, wrap it in a [Button](./Button.md) or an `<a>` that has its own accessible name.
