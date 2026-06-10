// AUTO-GENERATED — do not edit by hand.
// Source: src/tokens.css + src/daisy-fixes.css + src/Form.css.
// Regenerate with: node scripts/gen-proto-css.mjs
// Injected at runtime via lib/inject-*.ts to bypass the SDK's CSS pipeline.

export const staticCss = `/*
 * Design-system token bridge.
 *
 * Reads from ServiceNow's Now Design System CSS custom properties
 * (--now-*) which are delivered at runtime via <sdk:now-ux-globals>.
 *
 * CRITICAL: Now Design System stores color tokens as bare RGB triplets
 * (e.g. \`255,255,255\`), NOT as full CSS color values. We must always
 * wrap them with rgb() or rgba() at the consumption point:
 *
 *     color: rgb(var(--now-color_text--primary));        ✓
 *     background: var(--now-color_background--primary);  ✗ resolves to "255,255,255"
 *                                                         which is not a valid color
 *
 * Every --ds-* color token defined below is pre-wrapped — components
 * just reference --ds-* directly and get a real color back.
 *
 * Fallbacks inside var() are RGB triplets matching the format, so the
 * rgb() wrapper still produces a valid color if the host variable is
 * missing.
 */

:root {
    /* ===== Brand / accent (interactive blue scale) ===== */
    --ds-color-accent-1: rgb(var(--now-color--interactive-0, 189, 222, 231));
    --ds-color-accent-3: rgb(var(--now-color--primary-brand-2, 184, 219, 229));
    --ds-color-accent-5: rgb(var(--now-color--primary-brand-6, 92, 174, 196));
    --ds-color-accent-7: rgb(var(--now-color--interactive-2, 0, 128, 163));
    --ds-color-accent-8: rgb(var(--now-color--primary-2, 0, 86, 110));
    --ds-color-accent-9: rgb(var(--now-color--primary-3, 0, 45, 57));

    /* ===== Neutrals ===== */
    --ds-color-neutral-1: rgb(var(--now-color--neutral-0, 255, 255, 255));
    --ds-color-neutral-2: rgb(var(--now-color--neutral-1, 235, 243, 246));
    --ds-color-neutral-3: rgb(var(--now-color--neutral-2, 216, 227, 231));
    --ds-color-neutral-4: rgb(var(--now-color--neutral-3, 198, 212, 217));
    --ds-color-neutral-5: rgb(var(--now-color--neutral-4, 177, 195, 201));
    --ds-color-neutral-6: rgb(var(--now-color--neutral-6, 140, 164, 172));
    --ds-color-neutral-7: rgb(var(--now-color--neutral-8, 105, 131, 140));
    --ds-color-neutral-8: rgb(var(--now-color_text--tertiary, 74, 94, 101));
    --ds-color-neutral-9: rgb(var(--now-color_text--secondary, 41, 65, 73));
    --ds-color-neutral-10: rgb(var(--now-color_text--primary, 23, 43, 49));

    /* ===== Status colors (from --now-color--alert-*) ===== */
    --ds-color-positive-1: rgb(var(--now-color--alert-positive-0, 202, 223, 192));
    --ds-color-positive-7: rgb(var(--now-color--alert-positive-3, 38, 97, 8));
    --ds-color-positive-9: rgb(var(--now-color--alert-positive-5, 11, 28, 2));

    --ds-color-negative-1: rgb(var(--now-color--alert-critical-0, 248, 200, 205));
    --ds-color-negative-7: rgb(var(--now-color--alert-critical-3, 182, 28, 45));
    --ds-color-negative-9: rgb(var(--now-color--alert-critical-5, 91, 14, 22));

    --ds-color-caution-1: rgb(var(--now-color--alert-high-0, 255, 229, 191));
    --ds-color-caution-7: rgb(var(--now-color--alert-high-3, 192, 115, 0));
    --ds-color-caution-9: rgb(var(--now-color--alert-high-5, 71, 42, 0));

    /* ===== Semantic surfaces =====
     * IMPORTANT: --now-color_background--primary is the white surface
     * for cards/dialogs/popovers. --secondary (243,248,249) is the
     * lighter blue-gray PAGE canvas — they're not "primary surface" /
     * "secondary surface" as their names imply.
     */
    --ds-bg-page: rgb(var(--now-color_background--secondary, 243, 248, 249));
    --ds-bg-surface: rgb(var(--now-color_background--primary, 255, 255, 255));
    --ds-bg-surface-raised: rgb(var(--now-color_background--primary, 255, 255, 255));
    --ds-bg-subtle: rgb(var(--now-color_background--tertiary, 229, 237, 240));
    --ds-bg-hover: rgb(var(--now-color--interactive-0, 189, 222, 231));
    --ds-bg-active: rgb(var(--now-color_background--tertiary, 229, 237, 240));
    --ds-bg-selected: rgb(var(--now-color--interactive-0, 189, 222, 231));
    --ds-bg-disabled: rgb(var(--now-color_background--tertiary, 229, 237, 240));

    /* Modal/dialog dimmer composed from color + alpha tokens */
    --ds-bg-overlay: rgba(
        var(--now-modal_overlay--background-color, 0, 0, 0),
        var(--now-modal_overlay--background-color-alpha, 0.5)
    );

    /* ===== Semantic text ===== */
    --ds-text-primary: rgb(var(--now-color_text--primary, 23, 43, 49));
    --ds-text-secondary: rgb(var(--now-color_text--secondary, 41, 65, 73));
    --ds-text-tertiary: rgb(var(--now-color_text--tertiary, 74, 94, 101));
    --ds-text-inverse: rgb(var(--now-color_text--primary-actionable, 255, 255, 255));
    --ds-text-accent: rgb(var(--now-text-link--primary--color, 0, 104, 132));
    --ds-text-positive: rgb(var(--now-color--alert-positive-3, 38, 97, 8));
    --ds-text-negative: rgb(var(--now-color--alert-critical-3, 182, 28, 45));
    --ds-text-caution: rgb(var(--now-color--alert-high-3, 192, 115, 0));
    --ds-text-disabled: rgb(var(--now-color_text--tertiary, 74, 94, 101));

    /* ===== Semantic borders ===== */
    --ds-border-subtle: rgb(var(--now-color_border--tertiary, 215, 225, 229));
    --ds-border-default: rgb(var(--now-color_border--secondary, 202, 215, 219));
    --ds-border-strong: rgb(var(--now-color_border--primary, 189, 203, 208));
    --ds-border-accent: rgb(var(--now-color--interactive-2, 0, 128, 163));
    --ds-border-focus: rgb(var(--now-color--focus-ring, 36, 138, 19));
    /* Theme uses a GREEN focus accent (36,138,19), not blue. The ring is
     * a soft halo rather than a hard band — a solid 2px green stripe
     * looks aggressive next to the green focus border, especially as an
     * inset ring on the accordion. Alpha 0.5 gives a glow that reads as
     * "focused" without competing with the underlying surface color. */
    --ds-ring-focus: 0 0 0 3px rgba(var(--now-color--focus-ring, 36, 138, 19), 0.5);

    /* ===== Typography ===== */
    --ds-font-family-body: var(--now-font-family, Lato, Arial, sans-serif);
    --ds-font-family-heading: var(
        --now-heading--header-primary--font-family,
        Cabin,
        Arial,
        sans-serif
    );
    --ds-font-family-mono: "SF Mono", Monaco, Menlo, Consolas, monospace;

    --ds-font-size-xs: var(--now-font-size--xs, 0.625rem); /* 10px */
    --ds-font-size-sm: var(--now-font-size--sm, 0.75rem); /* 12px */
    --ds-font-size-md: var(--now-font-size--md, 0.875rem); /* 14px */
    --ds-font-size-lg: var(--now-font-size--md1, 1rem); /* 16px */
    --ds-font-size-xl: var(--now-font-size--md2, 1.125rem); /* 18px */
    --ds-font-size-2xl: var(--now-font-size--lg, 1.25rem); /* 20px */
    --ds-font-size-3xl: var(--now-font-size--lg1, 1.5rem); /* 24px */

    --ds-font-weight-regular: 400;
    --ds-font-weight-medium: 500;
    --ds-font-weight-semibold: 600;
    --ds-font-weight-bold: 700;

    --ds-line-height-tight: var(--now-static-line-height--sm, 1.33);
    --ds-line-height-normal: var(--now-static-line-height, 1.45);
    --ds-line-height-loose: 1.6;

    /* ===== Spacing ===== */
    --ds-space-0: 0;
    --ds-space-1: var(--now-space--xs, 0.25rem); /* 4px */
    --ds-space-2: var(--now-space--sm, 0.5rem); /* 8px */
    --ds-space-3: var(--now-space--sm2, 0.75rem); /* 12px */
    --ds-space-4: var(--now-space--md1, 1rem); /* 16px */
    --ds-space-5: var(--now-space--lg, 1.25rem); /* 20px */
    --ds-space-6: var(--now-space--lg2, 1.5rem); /* 24px */
    --ds-space-8: var(--now-space--lg6, 2rem); /* 32px */
    --ds-space-10: var(--now-space--xl, 2.5rem); /* 40px */
    --ds-space-12: var(--now-space--xl4, 3rem); /* 48px */

    /* ===== Radius ===== */
    --ds-radius-sm: var(--now-static-border-radius--sm, 0.125rem); /* 2px */
    --ds-radius-md: var(--now-static-border-radius--md, 0.25rem); /* 4px */
    --ds-radius-lg: var(--now-static-border-radius--lg, 0.5rem); /* 8px */
    --ds-radius-xl: var(--now-static-border-radius--lg, 0.5rem); /* 8px (no xl token) */
    --ds-radius-full: 999px;

    /* ===== Shadow ===== */
    --ds-shadow-sm: var(--now-static-drop-shadow--sm, 0 0.125rem 0.25rem 0 rgba(56, 56, 56, 0.25));
    --ds-shadow-md: var(--now-static-drop-shadow--md, 0 0.25rem 0.5rem 0 rgba(56, 56, 56, 0.25));
    --ds-shadow-lg: var(--now-static-drop-shadow--lg, 0 0.5rem 0.75rem 0 rgba(56, 56, 56, 0.25));
    --ds-shadow-overlay: var(--now-static-drop-shadow--xl, 0 0.75rem 1rem 0 rgba(56, 56, 56, 0.25));

    /* ===== Motion ===== */
    --ds-duration-fast: var(--now-motion--duration--faster, 100ms);
    --ds-duration-normal: var(--now-motion--duration--normal, 200ms);
    --ds-easing-standard: var(--now-motion--ease--focus-standard, cubic-bezier(0.4, 0, 0.5, 1));

    /* ===== Z-index scale =====
     * Stay above ServiceNow chrome (modal layer is 4000) but layered
     * among ourselves so tooltips beat popovers beat dialogs beat the
     * dimmer. We deliberately exceed --now-static-layer--modal so our
     * dialogs sit above any platform notifications/toasts.
     */
    --ds-z-sticky: 10;
    --ds-z-overlay: 9000;
    --ds-z-dialog: 9001;
    --ds-z-popover: 9100;
    --ds-z-tooltip: 9200;
}

@media (prefers-reduced-motion: reduce) {
    :root {
        --ds-duration-fast: 1ms;
        --ds-duration-normal: 1ms;
    }
}

/*
 * Corrective rules for the DaisyUI bridge.
 *
 * These are unlayered (so they win over DaisyUI's \`utilities\` layer) and every
 * selector requires a DaisyUI class, so they are inert in primitives mode —
 * the rules only match once the toggle has added the mapped classes.
 */

/*
 * Page canvas in DaisyUI mode — Karuna's recessed surface (base-200), one step
 * below the white cards (base-100). Using the token instead of a fixed hex keeps
 * the light value (#f4f3f0) but also tracks the dark theme, where a hardcoded
 * light beige would otherwise wash out the page. Scoped to [data-theme] (set on
 * <html> only while DaisyUI is on) so primitives mode keeps its own background.
 */
[data-theme] body {
    background-color: var(--color-base-200);
}

/*
 * The form's section/group card is transparent, so on the neutral canvas above
 * it now shows the beige page colour. Keep it a white panel, and align its
 * proto border (4px radius, --ds-border-subtle) with the DaisyUI look: the box
 * radius and the same input-border hairline (base-content @ 20%) used by the
 * inputs, selects and tabs. Scoped to [data-theme] so primitives mode is
 * untouched.
 */
[data-theme] .now-schema-form__section,
[data-theme] .now-schema-form__group {
    background-color: var(--color-base-100);
    border-color: color-mix(in oklab, var(--color-base-content) 20%, transparent);
    border-radius: var(--radius-box);
}

/*
 * NowList in DaisyUI mode. The list is unmapped, so it keeps the proto surface
 * tokens — which are a cold blue-black in the dark theme and don't line up with
 * the warm-neutral DaisyUI cards (the form) beside it. Re-point the proto tokens
 * to the matching DaisyUI base tokens on the list root; because custom
 * properties inherit, the header, rows, footer and borders all pick them up, so
 * the whole list tracks the cards (white track + zebra in light, the same warm
 * near-blacks in dark) and shares the input-border hairline.
 */
[data-theme] .ds-list {
    --ds-bg-surface: var(--color-base-100);
    --ds-bg-page: var(--color-base-200);
    --ds-bg-hover: var(--color-base-300);
    --ds-border-subtle: color-mix(in oklab, var(--color-base-content) 20%, transparent);
    --ds-border-default: color-mix(in oklab, var(--color-base-content) 20%, transparent);
    /* Current-page chip: the proto active colour is a cold blue-grey in dark.
       Tint it from base-200 instead, so it reads as a subtle neutral fill in
       both themes. */
    --ds-bg-active: color-mix(in oklab, var(--color-base-200), #000 7%);
    border-radius: var(--radius-box);
}

/* Footer text sits at ~14px across the count, pager and page-size controls. */
[data-theme] .ds-list__footer,
[data-theme] .ds-list__count,
[data-theme] .ds-list__pagesize,
[data-theme] .ds-list__page {
    font-size: 14px;
}

/* Larger ~40x40 page chips with a softer ~8px corner. */
[data-theme] .ds-list__page {
    min-width: 40px;
    height: 40px;
    border-radius: var(--radius-box);
}

/*
 * DaisyUI's \`.tab-content\` is \`display: none\` and is only revealed by the
 * adjacent-sibling rule \`[aria-selected="true"] + .tab-content\`. That assumes
 * DaisyUI's flat markup, where the active tab and its panel are siblings. Radix
 * nests the triggers inside \`.tabs-list\`, so the active tab is never adjacent to
 * the content panel and the selector never matches — every panel stays hidden.
 *
 * Radix already controls visibility itself (the active panel has
 * data-state="active"; inactive panels get the \`hidden\` attribute), so just
 * reveal the active panel. Scoping to data-state="active" leaves Radix's hidden
 * inactive panels alone.
 */
.ds-tabs-content.tab-content[data-state="active"] {
    display: block;
}

/*
 * Tabs (DaisyUI \`tabs-box\`): match Karuna's box-tabs look.
 *
 * DaisyUI's default box tabs sit on a flat base-200 fill with no border and
 * highlight the active tab with a white pill + soft shadow (and the proto
 * accent-blue label shows through). Karuna's version is a white track with a
 * hairline border, a solid warm-charcoal pill (neutral-700) with light text for
 * the active tab, and a subtle grey fill on hover for the others. Radix marks
 * the active trigger with aria-selected="true".
 */
.ds-tabs-list.tabs-box {
    background-color: var(--color-base-100);
    /* Match the input border colour (DaisyUI's --input-color: base-content @ 20%). */
    border: 1px solid color-mix(in oklab, var(--color-base-content) 20%, transparent);
}

/*
 * DaisyUI's box tab is ~56px tall (40px height + the proto trigger's 8px block
 * padding). Drop the block padding and pin the height so the pill is ~42px.
 */
.ds-tabs-trigger.tab {
    height: 42px;
    padding-block: 0;
}

.ds-tabs-trigger.tab[aria-selected="true"] {
    background-color: var(--neutral-700);
    color: var(--color-neutral-content);
}

/* Inactive label: DaisyUI tints it 50% black; nudge ~10% darker for legibility. */
.ds-tabs-trigger.tab:not([aria-selected="true"]) {
    color: color-mix(in oklab, var(--color-base-content) 60%, transparent);
}

.ds-tabs-trigger.tab:hover:not([aria-selected="true"], [data-disabled]) {
    background-color: var(--color-base-200);
}

/*
 * DaisyUI's \`.btn\` sets \`width: unset\`, which undoes the proto button's
 * \`width: max-content\`. In sections whose body is \`display: flex;
 * flex-direction: column\` (Dialog / Alert dialog / Popover / Dropdown triggers),
 * that lets the button stretch to the full row width. Restore content sizing.
 */
.ds-button.btn {
    width: max-content;
}

/*
 * DaisyUI's \`.btn\` doesn't react to Radix's \`data-state="on"\` (used by Toggle
 * and Toggle group), so a pressed toggle looks identical to an unpressed one.
 * Give the pressed state the Now "selected" treatment so it reads as active.
 */
.ds-toggle.btn[data-state="on"] {
    background-color: var(--color-primary);
    border-color: var(--color-primary);
    color: var(--color-primary-content);
}

/*
 * DaisyUI's \`.select\` paints its own dropdown caret via background-image. The
 * proto select trigger already renders a chevron icon, so the two stack up as a
 * double arrow. Drop DaisyUI's painted caret and keep the proto one.
 *
 * DaisyUI also reserves ~1.75rem of inline-end padding for that (now removed)
 * caret, which floats our chevron too far from the edge. Match the proto
 * trigger's even padding so the chevron sits where it does in default mode.
 */
.ds-select-trigger.select {
    background-image: none;
    padding-inline-end: var(--ds-space-3);
}

/*
 * DaisyUI's .input / .textarea / .select have a fixed default width (~20rem), so
 * in a wide container like the form or dialog they don't fill it (they sit at
 * 320px, narrower than the full-width inputs and reference fields next to them).
 * Match the proto behaviour and fill the field.
 */
.ds-input.input,
.ds-textarea.textarea,
.ds-select-trigger.select {
    width: 100%;
}

/*
 * Exception: the list pager's records-per-page select is intentionally compact.
 * The width: 100% above lets it grab the flex row, shrinking the "Records per
 * page" label until it wraps onto two lines. Keep this one intrinsic-width.
 */
.ds-select-trigger.ds-list__pagesize-trigger.select {
    width: auto;
}

/*
 * Menu / Select popovers — match Karuna's dropdown style.
 *
 * These (DropdownMenu, ContextMenu, Select content) render in Radix portals at
 * <body>, so they're scoped to [data-theme] (set on <html> only while
 * DaisyUI is on) rather than to the mapped classes. Karuna's look: a rounded
 * white panel with a soft shadow + hairline border, taller rows, and a neutral
 * grey rounded highlight on the hovered / current item (not a coloured fill).
 */
[data-theme] .ds-menu-content,
[data-theme] .ds-select-content {
    background: var(--color-base-100);
    border: 1px solid var(--color-base-300);
    border-radius: var(--radius-box);
    box-shadow: var(--shadow-lg);
    padding: 0.375rem;
}

/*
 * Tooltip — Tooltip is left unmapped (no DaisyUI structural analog), so it keeps
 * the proto look in DaisyUI mode. Karuna's tooltip uses a larger label and more
 * rounded corners than the proto default. It renders in a Radix portal at
 * <body>, so it's scoped to [data-theme] (set on <html> only while DaisyUI is
 * on) rather than to a mapped class.
 */
[data-theme] .ds-tooltip-content {
    font-size: var(--ds-font-size-md);
    border-radius: var(--radius-field);
    text-align: center;
}

/* Navigation-menu dropdown: same Karuna panel as the other menus. */
[data-theme] .ds-nav-content {
    background: var(--color-base-100);
    border: 1px solid var(--color-base-300);
    border-radius: var(--radius-box);
    box-shadow: var(--shadow-lg);
}

/*
 * Match the select panel to the trigger width. Radix's popper positioning
 * exposes --radix-select-trigger-width but sizes the panel to its content
 * unless we opt in, which is why the dropdown was narrower than the trigger.
 */
[data-theme] .ds-select-content {
    min-width: var(--radix-select-trigger-width);
}

[data-theme] .ds-menu-item,
[data-theme] .ds-menu-checkbox-item,
[data-theme] .ds-menu-radio-item,
[data-theme] .ds-menu-subtrigger,
[data-theme] .ds-select-item {
    height: 36px;
    border-radius: var(--radius-field);
    color: var(--color-base-content);
}

/* Hovered / keyboard-current / open item: neutral grey rounded highlight. */
[data-theme] .ds-menu-item[data-highlighted],
[data-theme] .ds-menu-checkbox-item[data-highlighted],
[data-theme] .ds-menu-radio-item[data-highlighted],
[data-theme] .ds-menu-subtrigger[data-highlighted],
[data-theme] .ds-menu-subtrigger[data-state="open"],
[data-theme] .ds-select-item[data-highlighted] {
    background: var(--color-base-300);
    color: var(--color-base-content);
}

/* Checkmark / selection indicator follows the text colour, not Now teal. */
[data-theme] .ds-menu-item__indicator,
[data-theme] .ds-select-item__indicator {
    color: var(--color-base-content);
}

/*
 * Disabled items: the rules above set every item to base-content, which clobbers
 * the proto disabled colour. Restore a muted, non-interactive look. (Higher
 * specificity via [data-disabled] so it wins over the base item colour.)
 */
[data-theme] .ds-menu-item[data-disabled],
[data-theme] .ds-menu-checkbox-item[data-disabled],
[data-theme] .ds-menu-radio-item[data-disabled],
[data-theme] .ds-select-item[data-disabled] {
    color: var(--color-text-disabled);
    cursor: not-allowed;
}

/* Section labels + separators in Karuna's neutral tones. */
[data-theme] .ds-menu-label,
[data-theme] .ds-select-label {
    color: var(--color-text-tertiary);
}

[data-theme] .ds-menu-separator,
[data-theme] .ds-select-separator {
    background: var(--color-base-300);
}

/* Destructive item keeps the error colour; highlight stays neutral. */
[data-theme] .ds-menu-item[data-variant="danger"] {
    color: var(--color-error);
}
[data-theme] .ds-menu-item[data-variant="danger"][data-highlighted] {
    background: var(--color-base-300);
    color: var(--color-error);
}

/**
 * Default styles for the React \`<NowSchemaForm>\` component.
 *
 * Themed off the \`--ds-*\` design tokens (see tokens.css) so the form chrome
 * re-themes with the primitives — labels, borders, the submit button, and
 * status text all follow the host palette (and adapt to dark themes) rather
 * than hardcoded colors. Consumer CSS still cascades in freely; the class
 * taxonomy is BEM-shaped and stable:
 *
 *   .now-schema-form               root container
 *   .now-schema-form__group        section (fieldset)
 *   .now-schema-form__group-title  section legend
 *   .now-schema-form__field        wrapper around one field
 *   .now-schema-form__field--boolean / --radio / --reference / --fallback
 *   .now-schema-form__label / --inline / --required
 *   .now-schema-form__required-marker
 *   .now-schema-form__input / __select / __textarea / __checkbox / __radio
 *   .now-schema-form__radio-group / __radio-option
 *   .now-schema-form__hint         description / help text
 *   .now-schema-form__fallback     read-only display for unknown types
 *
 * Reference fields use the shared <Typeahead> primitive (ds-typeahead, see
 * components/Typeahead.css), not classes in this file.
 *
 * Per-field targeting: every field wrapper carries \`data-field="<name>"\`.
 */

.now-schema-form {
    display: flex;
    flex-direction: column;
    gap: var(--ds-space-3);
    font-family: var(--ds-font-family-body);
    color: var(--ds-text-primary);
    box-sizing: border-box;
}

.now-schema-form__group {
    border: 1px solid var(--ds-border-subtle);
    border-radius: var(--ds-radius-md);
    padding: var(--ds-space-3) var(--ds-space-4);
    margin: var(--ds-space-1) 0;
}

.now-schema-form__group-title {
    font-weight: var(--ds-font-weight-semibold);
    font-size: var(--ds-font-size-sm);
    color: var(--ds-text-secondary);
    padding: 0 var(--ds-space-1);
}

/* Section layout (rendered when ui.layout.sections is present). */
.now-schema-form__section {
    border: 1px solid var(--ds-border-subtle);
    border-radius: var(--ds-radius-md);
    padding: var(--ds-space-3) var(--ds-space-4) var(--ds-space-4);
    margin: 0;
}

.now-schema-form__section-caption {
    font-weight: var(--ds-font-weight-semibold);
    font-size: var(--ds-font-size-sm);
    color: var(--ds-text-secondary);
    padding: 0 var(--ds-space-1);
}

.now-schema-form__section-rows {
    display: flex;
    flex-direction: column;
    gap: var(--ds-space-3);
}

/* \`grid-template-columns\` is set inline based on cell count per row. */
.now-schema-form__row {
    display: grid;
    gap: var(--ds-space-4);
}

/* Cell: vertical stack of fields. \`min-width: 0\` prevents long inputs
 * from forcing the grid track wider. */
.now-schema-form__cell {
    display: flex;
    flex-direction: column;
    gap: var(--ds-space-2);
    min-width: 0;
}

.now-schema-form__field {
    display: flex;
    flex-direction: column;
    gap: var(--ds-space-1);
}

.now-schema-form__field--boolean {
    flex-direction: row;
    align-items: center;
    gap: var(--ds-space-2);
}

.now-schema-form__field--radio {
    border: none;
    padding: 0;
    margin: 0;
}

.now-schema-form__label {
    font-size: var(--ds-font-size-sm);
    font-weight: var(--ds-font-weight-medium);
    color: var(--ds-text-primary);
}

.now-schema-form__label--inline {
    font-weight: var(--ds-font-weight-regular);
}

.now-schema-form__required-marker {
    color: var(--ds-text-negative);
}

.now-schema-form__input,
.now-schema-form__select,
.now-schema-form__textarea {
    padding: var(--ds-space-2);
    background: var(--ds-bg-surface);
    color: var(--ds-text-primary);
    border: 1px solid var(--ds-border-default);
    border-radius: var(--ds-radius-sm);
    font: inherit;
    box-sizing: border-box;
    width: 100%;
}

.now-schema-form__textarea {
    resize: vertical;
    min-height: 80px;
}

.now-schema-form__radio-group {
    display: flex;
    flex-direction: column;
    gap: var(--ds-space-1);
}

.now-schema-form__radio-option {
    display: flex;
    align-items: center;
    gap: var(--ds-space-2);
    font-size: var(--ds-font-size-sm);
}

.now-schema-form__hint {
    color: var(--ds-text-tertiary);
    font-size: var(--ds-font-size-sm);
}

/* Reference fields render the shared <Typeahead> primitive (see
   components/Typeahead.css); read-only / schema-mode references render a
   disabled <Input>. No reference-specific chrome lives here. */

.now-schema-form__fallback {
    padding: var(--ds-space-2);
    background: var(--ds-bg-subtle);
    border: 1px dashed var(--ds-border-default);
    border-radius: var(--ds-radius-sm);
    color: var(--ds-text-secondary);
    font-size: var(--ds-font-size-sm);
}

.now-schema-form__input:invalid,
.now-schema-form__select:invalid,
.now-schema-form__textarea:invalid {
    border-color: var(--ds-text-negative);
}

/* Submit row (rendered when onSubmit is provided). The button itself is the
   <Button> primitive (ds-button--primary), so it carries its own styling. */
.now-schema-form__submit-row {
    display: flex;
    align-items: center;
    gap: var(--ds-space-3);
    padding-top: var(--ds-space-3);
    margin-top: var(--ds-space-2);
    border-top: 1px solid var(--ds-border-subtle);
}

.now-schema-form__submit-error {
    color: var(--ds-text-negative);
    font-size: var(--ds-font-size-sm);
}

/* Glide-mode loading / error states. */
.now-schema-form__loading,
.now-schema-form__error {
    padding: var(--ds-space-3);
    font-size: var(--ds-font-size-sm);
    color: var(--ds-text-tertiary);
    font-family: var(--ds-font-family-body);
}

.now-schema-form__error {
    color: var(--ds-text-negative);
}`;
