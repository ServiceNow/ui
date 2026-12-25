# Icons (/ui/pr-preview/pr-237/docs/react/components/icons)

```ts
import { PlusIcon } from "@servicenow/ui-react/icons";
```

## When to use [#when-to-use]

- For an icon in a [Button](/ui/pr-preview/pr-237/docs/react/components/button) (`startIcon`, `endIcon`, or the child of an `iconOnly` button), a menu item, or beside text.
- For a loading state, use [`SpinnerIcon`](#spinnericon).

Import icons from `@servicenow/ui-react/icons`, not from `@radix-ui/react-icons`. That package is a dependency of this one, not of your app. A direct import works only while your package manager hoists it.

## Names [#names]

This entry re-exports every icon in [Radix Icons](https://www.radix-ui.com/icons). Each name is PascalCase and ends in `Icon`. The entry adds one icon of its own, [`SpinnerIcon`](#spinnericon).

Names follow the icon gallery: `magnifying-glass` there is `MagnifyingGlassIcon` here. Several names end in a number (`Pencil1Icon`, `Cross2Icon`). A wrong name is a type error, so check the gallery or let your editor complete the import.

<IconExplorer />

## Props [#props]

Each icon is a `forwardRef` component that renders an `<svg>`.

- The default size is `width="15" height="15"`. Set `width` and `height` to resize it.
- The default `color` prop is `"currentColor"`, which the icon sets as the path `fill`. The icon follows the surrounding text color.
- The icon spreads other SVG attributes (`className`, `style`, `aria-*`) onto the `<svg>`, and `ref` reaches it. The type sets `children` to `never`.
- `color` sets the path `fill`. To tint an icon with CSS `color`, leave `color` at its `"currentColor"` default.

## Accessibility [#accessibility]

The icons set no `aria-hidden`, `role` or title, so an icon has no accessible name.

- If a label sits next to the icon, set `aria-hidden="true"` on the icon.
- For an `iconOnly` [Button](/ui/pr-preview/pr-237/docs/react/components/button), set `aria-label` on the button.
- A standalone meaningful icon needs `role="img"` and an `aria-label` on the icon.

## SpinnerIcon [#spinnericon]

A ring that turns, for a loading state.

```tsx
import { SpinnerIcon } from "@servicenow/ui-react/icons";

<SpinnerIcon role="status" aria-label="Loading" />
```

It takes the same props as the other icons. `color` sets the stroke of the ring, and
the default `"currentColor"` follows the text color. Its `ds-spinner` class turns it once a
second. The animation is CSS, so the icons entry loads `tokens.css` and the spinner's CSS. Under
`prefers-reduced-motion: reduce` it turns three times slower instead of stopping, so it
doesn't read as a hang.

For accessibility:

- On its own, give it `role="status"` and an `aria-label`, as above.
- Next to a text label such as "Saving…", set `aria-hidden="true"` and let the text say
  what is happening.

In a [Button](/ui/pr-preview/pr-237/docs/react/components/button) with a pending action, pass it as `startIcon` and keep the
label:

```tsx
<Button startIcon={<SpinnerIcon aria-hidden="true" />} disabled>
	Saving…
</Button>
```