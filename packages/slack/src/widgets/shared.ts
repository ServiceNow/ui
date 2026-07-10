/**
 * Shared helpers for the Slack widget catalog.
 */

import type { WidgetContext } from "@servicenow/core-components";
import type { PlainTextElement } from "@slack/types";

/** Current value as a display string (never null/undefined). */
export function valueString(ctx: WidgetContext): string {
	return ctx.value == null ? "" : String(ctx.value);
}

export function plainText(text: string): PlainTextElement {
	// Slack rejects empty plain_text objects; fall back to a single space.
	return { type: "plain_text", text: text || " " };
}
