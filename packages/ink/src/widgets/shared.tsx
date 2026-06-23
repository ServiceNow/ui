/**
 * Shared helpers for the Ink widget catalog.
 *
 * Text-like widgets delegate their editing to <TextInput> from
 * `ink-text-input` (real cursor, paste, mid-line edits) rather than a
 * hand-rolled key handler — they just gate it on `focus`. Choice / boolean
 * widgets, which need left/right semantics the form routes to them, define
 * `handleInput` instead.
 */

import type { WidgetContext } from "@servicenow/core-components";
import { isEditable } from "@servicenow/core-components";

/** Current value as a display string (never null/undefined). */
export function valueString(ctx: WidgetContext): string {
	return ctx.value == null ? "" : String(ctx.value);
}

/**
 * A field is editable (and thus focusable) unless marked read-only/disabled.
 * Re-exported from core's {@link isEditable} so terminal focus navigation and
 * the React adapter share one definition.
 */
export const editable = isEditable;
