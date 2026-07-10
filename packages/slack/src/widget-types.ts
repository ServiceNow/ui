/**
 * Slack-flavored widget contract.
 *
 * Block Kit views are plain JSON, not a live component tree — there is no
 * DOM (React's model) and no persistent keyboard focus loop (Ink's model).
 * Every render is a one-shot `(state) => View JSON` call, and a value change
 * arrives later as a separate HTTP interaction payload
 * (`block_actions`/`view_submission`) that must be turned back into a value
 * update. So a Slack widget is:
 *
 *   - `render`       — build the field's block from its current value.
 *   - `parseAction`  — turn Slack's state-value / block-action payload back
 *                       into a value, given ctx.setValue is not called live.
 *   - `validate`     — run at final submission, before the form is accepted.
 *   - `dispatchesAction` — opt in to Slack firing block_actions immediately
 *                       (rather than only at submission), for future
 *                       dependent-field re-render support.
 *
 * A widget with no `parseAction` (e.g. the fallback display widget) is
 * treated as non-interactive.
 */

import type { WidgetContext } from "@servicenow/core-components";
import type { KnownBlock } from "@slack/types";

/**
 * Widget context for the Slack adapter — the core `WidgetContext` plus the
 * deterministic Block Kit `block_id`/`action_id` this field renders under.
 */
export type SlackWidgetContext = WidgetContext & {
	blockId: string;
	actionId: string;
};

/**
 * Shared shape of a Slack `view.state.values[blockId][actionId]` StateValue
 * and a `body.actions[]` entry — both carry `value`/`selected_option(s)`
 * keyed the same way, so one `parseAction` serves both the view_submission
 * and block_actions call sites.
 */
export type SlackActionValue = {
	type?: string;
	value?: string;
	selected_option?: { value?: string; text?: unknown };
	selected_options?: { value?: string; text?: unknown }[];
};

export type SlackWidget = {
	/** Build this field's Block Kit block from its current value. */
	render: (ctx: SlackWidgetContext) => KnownBlock;

	/**
	 * Extract this field's new value from a state-value / block-action bag.
	 * Omit for non-interactive widgets (nothing to parse).
	 */
	parseAction?: (ctx: SlackWidgetContext, raw: SlackActionValue) => unknown;

	/**
	 * Validate this field's new value during view_submission. Return an
	 * error string to attach to Slack's `response_action: "errors"` map
	 * (keyed by block_id), or undefined if valid.
	 */
	validate?: (ctx: SlackWidgetContext, value: unknown) => string | undefined;

	/**
	 * Whether this field's element should set `dispatch_action: true` so
	 * Slack fires `block_actions` immediately rather than only at final
	 * submission. Defaults to false. Reserved for future conditional-field
	 * (dependent-field re-render) support — no built-in widget opts in yet.
	 */
	dispatchesAction?: (ctx: SlackWidgetContext) => boolean;
};
