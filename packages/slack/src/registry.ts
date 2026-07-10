/**
 * Slack adapter's widget registry. A single module-level instance of the
 * generic core WidgetRegistry, parameterized over `SlackWidget`, plus thin
 * functional wrappers so the public API mirrors the React/Ink adapters'
 * `registerWidget({ tester, widget })`.
 */

import type { UIOptions } from "@servicenow/core-components";
import { type WidgetEntry, WidgetRegistry } from "@servicenow/core-components";
import type { JSONSchema7 } from "json-schema";
import type { SlackWidget } from "./widget-types";

const registry = new WidgetRegistry<SlackWidget>();

export function registerWidget(entry: WidgetEntry<SlackWidget>): void {
	registry.register(entry);
}

export function setFallbackWidget(widget: SlackWidget): void {
	registry.setFallback(widget);
}

export function dispatchWidget(
	schema: JSONSchema7,
	ui?: UIOptions,
): SlackWidget {
	return registry.dispatch(schema, ui);
}

export function clearWidgets(): void {
	registry.clear();
}
