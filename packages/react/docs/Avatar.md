# Avatar

A person's picture, with initials or an icon as the fallback.

```ts
import { Avatar } from "@servicenow/react-components/Avatar";
```

## When to use

- Beside a name — assignee, caller, work-note author.
- In a list of people, where the picture helps scanning.

An avatar is decoration next to a name, not a substitute for it. On its own it
identifies nobody.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Avatar.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Avatar.example.tsx -->
```tsx
import { PersonIcon } from "@radix-ui/react-icons";
import { Avatar } from "@servicenow/react-components/Avatar";

export default function Example() {
	return (
		<div style={{ display: "flex", gap: 8, alignItems: "center" }}>
			{/* Image, with initials shown until it loads (or if it fails). */}
			<Avatar
				src="/api/now/attachment/8f2c/file"
				alt="Abel Tuter"
				fallback="AT"
			/>

			{/* No image — initials only. The name is beside it, so no alt text. */}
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
| `fallback` | `React.ReactNode` | No | - | Shown until the image loads, and permanently if it fails or `src` is omitted — typically initials or an icon. |
| `size` | `AvatarSize` | No | `"md"` | Diameter scale. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Avatar.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Avatar.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `AvatarSize` | `'sm' \| 'md' \| 'lg'` | Avatar diameter scale. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## How the fallback works

The image and the fallback are both rendered; the fallback shows until the image
loads and stays if it fails. With a `src` present, the fallback is delayed 200ms
so a cached image doesn't produce a flash of initials. With no `src`, it shows
immediately.

That makes `fallback` the thing worth getting right — user pictures in
ServiceNow are frequently missing:

```tsx
<Avatar src={user.photo} alt={user.name} fallback={initials(user.name)} />
```

## Accessibility

- `alt` describes the image. When the person's name is already beside the avatar,
  leave it as `""` (the default) so the name isn't announced twice.
- Set `alt` only when the avatar is the sole identifier — an author column with no
  visible name, say.
- The fallback is text or an icon inside the avatar, so an icon fallback
  announces nothing. That's the right outcome for a decorative avatar; if the
  avatar has to carry the identity, use initials plus `alt`.
- An avatar is not interactive. To make one clickable, wrap it in a
  [Button](./Button.md) or an `<a>` that has its own accessible name.
