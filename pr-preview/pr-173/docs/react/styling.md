# Styling (/ui/pr-preview/pr-173/docs/react/styling)

## Styled or unstyled [#styled-or-unstyled]

Every component has two entries:

```ts
import { Button } from "@servicenow/ui-react/Button"; // with CSS
import { Button } from "@servicenow/ui-react/unstyled/Button"; // without
```

The styled entry imports the component's CSS and the design tokens as a side effect.
The unstyled entry is the same component with no CSS. Both render the same DOM, class
names, and ARIA attributes. If your app brings its own design system, use the unstyled
entry.

The other pages use the styled paths.

## Design tokens [#design-tokens]

Every styled component loads `tokens.css`. It defines the `--ds-*` custom properties
once for the page. The values are the Horizon 2.0 defaults.

| Family | Tokens |
| --- | --- |
| Color scales | `--ds-color-accent-*`, `--ds-color-neutral-*`, `--ds-color-positive-*`, `--ds-color-negative-*`, `--ds-color-caution-*` |
| Roles | `--ds-bg-*`, `--ds-text-*`, `--ds-border-*` |
| Spacing and shape | `--ds-space-*`, `--ds-radius-*`, `--ds-shadow-*` |
| Type | `--ds-font-family-*`, `--ds-font-size-*`, `--ds-font-weight-*`, `--ds-line-height-*` |
| Motion | `--ds-duration-*`, `--ds-easing-*` |
| Other | `--ds-z-*` (stacking), `--ds-ring-focus`, `--ds-opacity-disabled` |

`tokens.css` ignores the host page's theme variables (`--now-*`). To change a value,
set the `--ds-*` property yourself:

```css
:root {
	--ds-text-accent: #0a5cd6;
}
```

Use the tokens in your own CSS too, so your markup matches the components. A page that
uses no styled component can import them directly:

```ts
import "@servicenow/ui-react/tokens.css";
```

## Dark mode and density [#dark-mode-and-density]

Light is the default. Two attributes switch the tokens for the element they're on and
everything inside it:

| Attribute | Effect |
| --- | --- |
| `data-theme="dark"` | Dark color values, and `color-scheme: dark`. |
| `data-density="comfy"` | Spacing unit 6px instead of 4px (`--ds-space-1` is `0.375rem`). |
| `data-density="cozy"` | Spacing unit 2px (`--ds-space-1` is `0.125rem`). |

Density scales spacing only. Control heights stay fixed.

Overlays render at the end of `<body>`, outside the element you set the attributes on.
That covers dialogs, popovers, menus, hover cards, tooltips, and the Select list. Set
the attributes on `<html>` so the overlays get them too:

```html
<html data-theme="dark" data-density="cozy">
```

Under `prefers-reduced-motion: reduce`, every `--ds-duration-*` token drops to `1ms`.

## Overriding styles [#overriding-styles]

All library CSS sits in a cascade layer named `ui`. CSS outside any layer beats
layered CSS whatever its specificity. So one class in your own stylesheet overrides a
component, with no chained `.ds-*` selectors and no `!important`:

```css
.toolbar-action:hover {
	background: var(--ds-color-accent-1);
}
```

The same works for a variant the library doesn't have. A success message, for example,
is a `neutral` message (announced as a status) restyled with a class:

```tsx
<NotificationMessage level="neutral" className="msg-positive">
	Saved
</NotificationMessage>
```

```css
.msg-positive {
	background: var(--ds-color-positive-1);
}

.msg-positive .ds-notification__text,
.msg-positive .ds-notification__icon {
	color: var(--ds-color-positive-9);
}
```

## With Tailwind or other cascade layers [#with-tailwind-or-other-cascade-layers]

The `ui` layer has two consequences:

- **Your global resets win too.** An unlayered `* { margin: 0; padding: 0 }` or
  `button { all: unset }` strips the components' spacing and borders. Scope resets to
  your own markup, or put them in a layer.
- **Layer order decides.** If your app uses layers (Tailwind does), the layer declared
  last wins. Declare `base` before `ui`, so resets keep the components' styles.
  Declare `components` and `utilities` after `ui`, so your overrides still win.

Declare the order once, at the top of your first stylesheet:

```css
@layer base, ui, components, utilities;
```