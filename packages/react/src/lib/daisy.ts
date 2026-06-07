/*
 * DaisyUI bridge for the "primitives" showcase.
 *
 * The proto components are styled with hand-rolled `ds-*` classes. This module
 * lets us *layer DaisyUI on top* without touching any component JSX:
 *
 *   - `DAISY_MAP` maps each `ds-*` class the components emit to the equivalent
 *     DaisyUI class(es).
 *   - `cx()` (see ./cx) consults `isDaisyEnabled()` at render time. When on, it
 *     keeps the original `ds-*` class AND appends the mapped DaisyUI class, so
 *     both stylesheets are present on the element.
 *   - Cascade layers (see ../daisy-layers.css) make DaisyUI's component classes
 *     win over the proto styles only while the toggle is on; in primitives mode
 *     the DaisyUI classes are simply absent.
 *
 * The enabled flag lives at module scope (not React state) because `cx` is a
 * plain function called all over the tree, not a hook. The toolbar toggle flips
 * it via `setDaisyEnabled` and re-renders the showcase so every `cx` call re-runs.
 */

let enabled = false

export function isDaisyEnabled(): boolean {
    return enabled
}

export function setDaisyEnabled(next: boolean): void {
    enabled = next
}

/**
 * `ds-*` class -> DaisyUI class(es).
 *
 * Dynamic variant classes (e.g. `ds-button--primary`) are listed by their fully
 * resolved name because that is what reaches `cx`. Components whose Radix-driven
 * markup has no close DaisyUI structural analog (Slider, Tooltip, HoverCard,
 * ScrollArea, Popover surfaces) are intentionally left unmapped.
 */
export const DAISY_MAP: Record<string, string> = {
    // Button
    'ds-button': 'btn',
    'ds-button--primary': 'btn-primary',
    'ds-button--secondary': 'btn-secondary',
    'ds-button--tertiary': 'btn-soft',
    'ds-button--danger': 'btn-error',
    'ds-button--ghost': 'btn-ghost',
    'ds-button--sm': 'btn-sm',
    'ds-button--md': 'btn-md',
    'ds-button--lg': 'btn-lg',
    'ds-button--icon': 'btn-square',

    // Badge
    'ds-badge': 'badge',
    'ds-badge--accent': 'badge-accent',
    'ds-badge--neutral': 'badge-neutral',
    'ds-badge--positive': 'badge-success',
    'ds-badge--caution': 'badge-warning',
    'ds-badge--negative': 'badge-error',
    'ds-badge--outline': 'badge-outline',

    // Card
    'ds-card': 'card bg-base-100',
    'ds-card--raised': 'card-border',
    'ds-card__title': 'card-title',
    'ds-card__body': 'card-body',
    'ds-card__footer': 'card-actions',

    // Checkbox / Radio / Switch are intentionally NOT mapped. Radix renders
    // each as a <button> with its OWN indicator child (the proto check / dot /
    // thumb). DaisyUI's `.checkbox` / `.radio` / `.toggle` are built for native
    // <input> and draw their own indicator on top, producing a doubled check,
    // two dots, or two knobs. The proto styling already handles these correctly.

    // Input / Textarea / Field
    'ds-input': 'input',
    'ds-textarea': 'textarea',
    'ds-field': 'fieldset',
    'ds-field__label': 'label',

    // Toggle (pressable button, not a switch)
    'ds-toggle': 'btn',
    'ds-toggle-group': 'join',

    // Tabs
    'ds-tabs-list': 'tabs tabs-box',
    'ds-tabs-trigger': 'tab',
    'ds-tabs-content': 'tab-content',

    // Progress
    'ds-progress': 'progress',
    'ds-progress--positive': 'progress-success',
    'ds-progress--caution': 'progress-warning',
    'ds-progress--negative': 'progress-error',

    // Accordion is intentionally NOT mapped. DaisyUI's `.collapse` shows/hides
    // its content via a grid + checkbox/details mechanism; it has no idea about
    // Radix's data-state, so the mapped content stays collapsed (height 0) even
    // when open. Proto handles expansion correctly via data-state.

    // Dialog / AlertDialog are intentionally NOT mapped. DaisyUI's `.modal-box`
    // defaults to opacity:0 and only animates in when wrapped in an open
    // `.modal`; Radix controls visibility itself via a portal, so the mapped
    // dialog renders fully transparent (i.e. "doesn't open"). Proto handles it.

    // Menu / DropdownMenu / ContextMenu
    'ds-menu-content': 'menu',
    'ds-menu-label': 'menu-title',
    // `ds-menu-separator` is NOT mapped: DaisyUI's `divider` is a tall flex
    // element with centered rule lines, which looks wrong as a 1px menu rule.

    // Select (trigger keeps DaisyUI's `select` look; its built-in dropdown arrow
    // is suppressed in daisy-fixes.css since the proto trigger already has one)
    'ds-select-trigger': 'select',
    'ds-select-content': 'menu',
    'ds-select-label': 'menu-title',
    // `ds-select-separator` is NOT mapped, for the same reason as the menu one.
    // (The reference typeahead reuses `ds-select-content` for its popover, so it
    // inherits the `menu` mapping above — no separate entry needed.)

    // Avatar
    'ds-avatar': 'avatar',
    'ds-avatar__fallback': 'avatar-placeholder',

    // Navigation menu is intentionally NOT mapped. It's a horizontal nav bar,
    // and DaisyUI's `menu` (a vertical list component) styles `:where(li …)`,
    // which bleeds into the dropdown content (it lives inside an <li>), graying
    // out the panel and text. Proto styles the bar; the dropdown panel is themed
    // like the other menus in daisy-fixes.css.

    // Note: `ds-separator` is intentionally NOT mapped. DaisyUI's `divider` is
    // designed to separate flex siblings (it's a 1rem-tall flex element with
    // its own rule lines), so applying it to a standalone Radix separator turns
    // a 1px line into a tall gray block. The proto separator is kept as-is.
}
