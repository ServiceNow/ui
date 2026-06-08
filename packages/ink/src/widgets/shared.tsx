/**
 * Shared helpers for the Ink widget catalog.
 *
 * Text-like widgets delegate their editing to <TextInput> from
 * `ink-text-input` (real cursor, paste, mid-line edits) rather than a
 * hand-rolled key handler — they just gate it on `focus`. Choice / boolean
 * widgets, which need left/right semantics the form routes to them, define
 * `handleInput` instead.
 */

import type { WidgetContext } from '@servicenow/now-schema-ui-core'
import { isDisabled, isReadOnly } from '@servicenow/now-schema-ui-core'

/** Current value as a display string (never null/undefined). */
export function valueString(ctx: WidgetContext): string {
    return ctx.value == null ? '' : String(ctx.value)
}

/** A field is editable (and thus focusable) unless marked read-only/disabled. */
export function editable(ctx: WidgetContext): boolean {
    return !isReadOnly(ctx) && !isDisabled(ctx)
}
