/**
 * React adapter's widget registry. A single module-level instance of the
 * generic WidgetRegistry, plus thin functional wrappers so the public API
 * stays `registerWidget({tester, widget})` rather than method calls.
 */

import type { UIOptions } from "@servicenow/now-schema-ui-core";
import {
	type WidgetEntry,
	WidgetRegistry,
} from "@servicenow/now-schema-ui-core";
import type { JSONSchema7 } from "json-schema";
import type { ReactWidget } from "./widget-types";

const registry = new WidgetRegistry<ReactWidget>();

export function registerWidget(entry: WidgetEntry<ReactWidget>): void {
	registry.register(entry);
}

export function setFallbackWidget(widget: ReactWidget): void {
	registry.setFallback(widget);
}

export function dispatchWidget(
	schema: JSONSchema7,
	ui?: UIOptions,
): ReactWidget {
	return registry.dispatch(schema, ui);
}

export function clearWidgets(): void {
	registry.clear();
}
