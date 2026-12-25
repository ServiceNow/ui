# Icons (/ui/pr-preview/pr-173/docs/react/components/icons)

```ts
import { PlusIcon } from "@servicenow/ui-react/icons";
```

## When to use [#when-to-use]

- For an icon in a [Button](/ui/pr-preview/pr-173/docs/react/components/button) (`startIcon`, `endIcon`, or the child of an `iconOnly` button), a menu item, or beside text.

Import icons from `@servicenow/ui-react/icons`, not from `@radix-ui/react-icons`. That package is a dependency of this one, not of your app. A direct import works only while your package manager hoists it.

## Names [#names]

This entry re-exports every icon in [Radix Icons](https://www.radix-ui.com/icons). Each name is PascalCase and ends in `Icon`. The entry adds no icons of its own.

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
- For an `iconOnly` [Button](/ui/pr-preview/pr-173/docs/react/components/button), set `aria-label` on the button.
- A standalone meaningful icon needs `role="img"` and an `aria-label` on the icon.