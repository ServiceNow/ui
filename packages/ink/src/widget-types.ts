/**
 * Ink-flavored widget contract.
 *
 * The React adapter's widget is a single `(ctx) => ReactNode` function —
 * the browser owns input handling (an `<input>` emits `onChange`). In a
 * terminal there are no native controls: the form owns one keyboard stream
 * (`useInput`) and routes keypresses to whichever field is focused. So an
 * Ink widget is two halves:
 *
 *   - `render`      — draw the control, told whether it's focused.
 *   - `handleInput` — mutate the value via `ctx.setValue` in response to a
 *                     keypress, but only while this field holds focus.
 *
 * A widget with no `handleInput` (reference display, fallback) is treated as
 * read-only and skipped by focus navigation unless `focusable` says
 * otherwise.
 */

import type { ReactNode } from 'react'
import type { Key } from 'ink'
import type { WidgetContext } from '@servicenow/now-schema-ui-core'

/**
 * Widget context for the Ink adapter — the core `WidgetContext` plus the
 * Glide table + record sys_id (table mode only). Reference widgets read these
 * to run server-side lookups and to decide whether they're interactive.
 */
export type InkWidgetContext = WidgetContext & {
    table?: string
    sysId?: string
    /**
     * Persist a display label for this field at the form level (e.g. the label
     * of a freshly-picked reference record). Survives the field scrolling out
     * of the viewport and remounting, where `ctx.displayValue` alone would fall
     * back to the raw stored value.
     */
    setDisplayValue?: (label: string) => void
}

export type InkFieldState = {
    /** True when this field is the highlighted navigation cursor. */
    focused: boolean
    /**
     * True when this field has been *activated* for editing (the user pressed
     * Enter on it). Text widgets only accept keystrokes while active; a
     * highlighted-but-inactive field is read-only. Escape exits edit mode
     * back to navigation, keeping the field highlighted.
     */
    active: boolean
}

export type InkWidget = {
    /**
     * Whether the field can take focus. Defaults to "focusable iff the widget
     * defines `handleInput`". Override to force a normally-interactive widget
     * read-only (e.g. a reference field with no Glide backing).
     */
    focusable?: (ctx: InkWidgetContext) => boolean
    /**
     * When true, the widget owns ↑/↓/Enter while active via its own
     * `useInput` (e.g. a reference dropdown). The form then won't treat Enter
     * as "commit & leave edit" for this field. Escape still exits edit mode
     * and Tab still navigates. Defaults to false.
     */
    capturesInput?: (ctx: InkWidgetContext) => boolean
    /**
     * Handle one keypress while this field is active (edit mode). Call
     * `ctx.setValue` to commit a change. The form only routes keys here while
     * the field is active; navigation / mode keys (↑/↓ in nav mode, Tab, Esc)
     * are handled by the form first.
     */
    handleInput?: (ctx: InkWidgetContext, input: string, key: Key) => void
    /** Draw the control. */
    render: (ctx: InkWidgetContext, state: InkFieldState) => ReactNode
}
