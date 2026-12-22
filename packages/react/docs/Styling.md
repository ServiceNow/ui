# Styling

Styled and unstyled imports, design tokens, dark mode and density, and overriding the
components' CSS.

## Styled or unstyled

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

## Design tokens

Every styled component loads `tokens.css`. It defines the `--ds-*` custom properties
once for the page. The values are the Horizon 2.0 defaults.

| Family | Tokens |
| --- | --- |
| Color scales | `--ds-color-accent-*`, `--ds-color-neutral-*`, `--ds-color-positive-*`, `--ds-color-negative-*`, `--ds-color-caution-*` |
| Category colors | `--ds-color-category-1` to `--ds-color-category-8` |
| Roles | `--ds-bg-*`, `--ds-text-*`, `--ds-border-*` |
| Spacing and shape | `--ds-space-*`, `--ds-radius-*`, `--ds-shadow-*`, `--ds-control-height` |
| Type | `--ds-font-family-*`, `--ds-font-size-*`, `--ds-font-weight-*`, `--ds-line-height-*` |
| Motion | `--ds-duration-*`, `--ds-easing-*` |
| Other | `--ds-z-*` (stacking), `--ds-ring-focus`, `--ds-opacity-disabled` |

The full list, with every token's light and dark value, is under
[Token reference](#token-reference). A misspelled name such as `--ds-bg-default` fails
silently: `var()` falls back to the inherited or initial value.

Use the category colors to tell items apart, such as chart series, legend entries or
tags. Use them in order, starting at `--ds-color-category-1`. In light mode, four of them
have less than 3:1 contrast on the surface, so put a text label next to each color. Do
not use the category colors for status. For status, use the `positive`, `caution` and
`negative` scales.

To make your own controls match the components, use `--ds-control-height` for the
height of a field or a medium button. Use `--ds-radius-overlay` for the corners of a
popover or a menu panel.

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

## Dark mode and density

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

### Dark mode on a ServiceNow UI page

`data-theme="dark"` recolors the components, but `tokens.css` doesn't style `html`
or `body`. On a UI page, the platform theme stylesheet that `<sdk:now-ux-globals>`
loads sets the background and text color of `html, body` from `--now-*` values. The
components turn dark and the page around them stays light.

Color the page from the tokens yourself, with a selector that is more specific than
the platform's `html, body`, so it wins whichever stylesheet loads last:

```css
html:root,
html:root > body {
	background: var(--ds-bg-page);
	color: var(--ds-text-primary);
}
```

Keep this rule outside any cascade layer. The platform's rule is unlayered, so a
layered rule loses to it whatever its specificity.

## Overriding styles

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

## With Tailwind or other cascade layers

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

## Token reference

Every token in `tokens.css`, generated from the stylesheet. "Same" means dark mode
keeps the light value. The spacing tokens change with `data-density` instead.

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/tokens.generated.md) -->
<!-- The below content is automatically added from ./generated/tokens.generated.md -->
### Brand (Horizon primary scale)

| Token | Light | Dark |
| --- | --- | --- |
| `--ds-color-accent-1` | `#dbe1e5` | `#012b40` |
| `--ds-color-accent-3` | `#c0cbd2` | `#153b51` |
| `--ds-color-accent-5` | `#738a9a` | `#516e80` |
| `--ds-color-accent-6` | `#426174` | `#8499a7` |
| `--ds-color-accent-7` | `#00283c` | `#012b40` |
| `--ds-color-accent-8` | `#143a50` | `#153b51` |
| `--ds-color-accent-9` | `#2a4d61` | `#284b60` |

### Neutrals

| Token | Light | Dark |
| --- | --- | --- |
| `--ds-color-neutral-1` | `#ffffff` | `#0d0d0c` |
| `--ds-color-neutral-2` | `#f4f3f0` | `#1a1917` |
| `--ds-color-neutral-3` | `#edece9` | `#1f1f1d` |
| `--ds-color-neutral-4` | `#e3e2df` | `#282725` |
| `--ds-color-neutral-5` | `#c2c1be` | `#3e3e3b` |
| `--ds-color-neutral-6` | `#8a8986` | `#696866` |
| `--ds-color-neutral-7` | `#656462` | `#8e8d8b` |
| `--ds-color-neutral-8` | `#4d4c4a` | `#acaba9` |
| `--ds-color-neutral-9` | `#343331` | `#d0cfcd` |
| `--ds-color-neutral-10` | `#171614` | `#f7f6f3` |

### Status

| Token | Light | Dark |
| --- | --- | --- |
| `--ds-color-positive-1` | `#f1fcf5` | `#00180a` |
| `--ds-color-positive-2` | `#a1f1c5` | `#002f18` |
| `--ds-color-positive-7` | `#00834f` | `#009159` |
| `--ds-color-positive-8` | `#006b3f` | `#00ac6c` |
| `--ds-color-positive-9` | `#005430` | `#23c885` |
| `--ds-color-negative-1` | `#fff7f6` | `#340000` |
| `--ds-color-negative-2` | `#ffd8d0` | `#580000` |
| `--ds-color-negative-3` | `#ffb8ad` | `#770000` |
| `--ds-color-negative-4` | `#ff9688` | `#950000` |
| `--ds-color-negative-7` | `#e2161c` | `#f22e2b` |
| `--ds-color-negative-8` | `#be0003` | `#ff6155` |
| `--ds-color-negative-9` | `#970000` | `#ff9284` |
| `--ds-color-caution-1` | `#fffbc9` | `#1b1300` |
| `--ds-color-caution-2` | `#ffe04d` | `#332600` |
| `--ds-color-caution-7` | `#8d6e00` | `#9c7a00` |
| `--ds-color-caution-8` | `#735a00` | `#b89100` |
| `--ds-color-caution-9` | `#5c4600` | `#d6ab00` |

### Category

| Token | Light | Dark |
| --- | --- | --- |
| `--ds-color-category-1` | `#257de0` | `#338ced` |
| `--ds-color-category-2` | `#f47230` | `#e76624` |
| `--ds-color-category-3` | `#00b894` | `#00a888` |
| `--ds-color-category-4` | `#f2a600` | `#d28e05` |
| `--ds-color-category-5` | `#ee7fac` | `#e24d8b` |
| `--ds-color-category-6` | `#008a17` | `#0aac23` |
| `--ds-color-category-7` | `#6a4ce2` | `#9887ef` |
| `--ds-color-category-8` | `#ec4647` | `#eb6263` |

### Surfaces

| Token | Light | Dark |
| --- | --- | --- |
| `--ds-bg-page` | `#edece9` | `#0d0d0c` |
| `--ds-bg-surface` | `#ffffff` | `#1a1917` |
| `--ds-bg-surface-raised` | `#ffffff` | `#1f1f1d` |
| `--ds-bg-subtle` | `#f4f3f0` | `#1f1f1d` |
| `--ds-bg-hover` | `#edece9` | `#282725` |
| `--ds-bg-active` | `#e3e2df` | `#3e3e3b` |
| `--ds-bg-selected` | `#e3e7ea` | `#153b51` |
| `--ds-bg-disabled` | `#e3e2df` | `#282725` |
| `--ds-bg-overlay` | `rgb(0 0 0 / 50%)` | `rgb(0 0 0 / 70%)` |

### Text

| Token | Light | Dark |
| --- | --- | --- |
| `--ds-text-primary` | `#000000` | `#e8e7e5` |
| `--ds-text-secondary` | `#4d4c4a` | `#acaba9` |
| `--ds-text-tertiary` | `#656462` | `#8e8d8b` |
| `--ds-text-inverse` | `#ffffff` | Same |
| `--ds-text-accent` | `#1b59bb` | `#5095ff` |
| `--ds-text-positive` | `#00834f` | `#009159` |
| `--ds-text-negative` | `#e2161c` | `#f22e2b` |
| `--ds-text-caution` | `#8d6e00` | `#9c7a00` |
| `--ds-text-disabled` | `#c2c1be` | `#3e3e3b` |

### Borders

| Token | Light | Dark |
| --- | --- | --- |
| `--ds-border-width` | `1px` | Same |
| `--ds-border-subtle` | `#e3e2df` | `#282725` |
| `--ds-border-default` | `#8a8986` | `#696866` |
| `--ds-border-strong` | `#00283c` | `#e0e5e9` |
| `--ds-border-accent` | `#00283c` | `#e0e5e9` |
| `--ds-border-focus` | `#000000` | `#e8e7e5` |
| `--ds-ring-focus` | `0 0 0 2px var(--ds-bg-surface), 0 0 0 4px var(--ds-border-focus)` | `0 0 0 2px var(--ds-bg-surface), 0 0 0 4px var(--ds-border-focus)` |

### Typography

| Token | Light | Dark |
| --- | --- | --- |
| `--ds-font-family-body` | `"ServiceNow Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` | Same |
| `--ds-font-family-heading` | `var(--ds-font-family-body)` | Same |
| `--ds-font-family-mono` | `"ServiceNow Sans Mono", ui-monospace, SFMono-Regular, Menlo, monospace` | Same |
| `--ds-font-size-xs` | `0.75rem` | Same |
| `--ds-font-size-sm` | `0.75rem` | Same |
| `--ds-font-size-md` | `0.875rem` | Same |
| `--ds-font-size-lg` | `1rem` | Same |
| `--ds-font-size-xl` | `1.125rem` | Same |
| `--ds-font-size-2xl` | `1.25rem` | Same |
| `--ds-font-size-3xl` | `1.5rem` | Same |
| `--ds-font-weight-regular` | `400` | Same |
| `--ds-font-weight-medium` | `500` | Same |
| `--ds-font-weight-semibold` | `600` | Same |
| `--ds-font-weight-bold` | `700` | Same |
| `--ds-line-height-tight` | `1.333` | Same |
| `--ds-line-height-normal` | `1.43` | Same |
| `--ds-line-height-loose` | `1.5` | Same |

### Spacing

| Token | Default | `comfy` | `cozy` |
| --- | --- | --- | --- |
| `--ds-space-0` | `0` | `0` | `0` |
| `--ds-space-1` | `0.25rem` | `0.375rem` | `0.125rem` |
| `--ds-space-2` | `0.5rem` | `0.75rem` | `0.25rem` |
| `--ds-space-3` | `0.75rem` | `1.125rem` | `0.375rem` |
| `--ds-space-4` | `1rem` | `1.5rem` | `0.5rem` |
| `--ds-space-5` | `1.25rem` | `1.875rem` | `0.625rem` |
| `--ds-space-6` | `1.5rem` | `2.25rem` | `0.75rem` |
| `--ds-space-8` | `2rem` | `3rem` | `1rem` |
| `--ds-space-10` | `2.5rem` | `3.75rem` | `1.25rem` |
| `--ds-space-12` | `3rem` | `4.5rem` | `1.5rem` |

### Radius

| Token | Light | Dark |
| --- | --- | --- |
| `--ds-radius-sm` | `0.5rem` | Same |
| `--ds-radius-md` | `0.75rem` | Same |
| `--ds-radius-lg` | `1rem` | Same |
| `--ds-radius-xl` | `1.3rem` | Same |
| `--ds-radius-full` | `999px` | Same |
| `--ds-radius-overlay` | `0.65rem` | Same |

### Sizing

| Token | Light | Dark |
| --- | --- | --- |
| `--ds-control-height` | `40px` | Same |

### Shadow

| Token | Light | Dark |
| --- | --- | --- |
| `--ds-shadow-sm` | `0 1px 3px 0 rgb(0 0 0 / 10%), 0 1px 2px -1px rgb(0 0 0 / 10%)` | `0 1px 3px 0 rgb(0 0 0 / 40%), 0 1px 2px -1px rgb(0 0 0 / 40%)` |
| `--ds-shadow-md` | `0 4px 6px -1px rgb(0 0 0 / 10%), 0 2px 4px -2px rgb(0 0 0 / 10%)` | `0 4px 6px -1px rgb(0 0 0 / 40%), 0 2px 4px -2px rgb(0 0 0 / 40%)` |
| `--ds-shadow-lg` | `0 10px 15px -3px rgb(0 0 0 / 10%), 0 4px 6px -4px rgb(0 0 0 / 10%)` | `0 10px 15px -3px rgb(0 0 0 / 40%), 0 4px 6px -4px rgb(0 0 0 / 40%)` |
| `--ds-shadow-xl` | `0 20px 25px -5px rgb(0 0 0 / 10%), 0 8px 10px -6px rgb(0 0 0 / 10%)` | `0 20px 25px -5px rgb(0 0 0 / 40%), 0 8px 10px -6px rgb(0 0 0 / 40%)` |
| `--ds-shadow-overlay` | `0 25px 50px -12px rgb(0 0 0 / 25%)` | `0 25px 50px -12px rgb(0 0 0 / 60%)` |

### Motion

| Token | Light | Dark |
| --- | --- | --- |
| `--ds-duration-fast` | `150ms` | Same |
| `--ds-duration-normal` | `250ms` | Same |
| `--ds-duration-slow` | `300ms` | Same |
| `--ds-easing-standard` | `cubic-bezier(0.3, 0, 0.29, 1)` | Same |
| `--ds-easing-enter` | `cubic-bezier(0.21, 0.64, 0.52, 1)` | Same |
| `--ds-easing-exit` | `cubic-bezier(0.71, 0.01, 1, 1)` | Same |
| `--ds-opacity-disabled` | `0.35` | Same |

### Z-index scale

| Token | Light | Dark |
| --- | --- | --- |
| `--ds-z-sticky` | `10` | Same |
| `--ds-z-overlay` | `9000` | Same |
| `--ds-z-dialog` | `9001` | Same |
| `--ds-z-popover` | `9100` | Same |
| `--ds-z-toast` | `9150` | Same |
| `--ds-z-tooltip` | `9200` | Same |
<!-- MARKDOWN-AUTO-DOCS:END -->
