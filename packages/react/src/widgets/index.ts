/**
 * Built-in widget catalog for the React adapter: maps each core
 * `WidgetKind` to the component that renders it.
 */

import type { UIOptions, WidgetKind } from "@servicenow/ui-sdk";
import { widgetKindOf } from "@servicenow/ui-sdk";
import type { JSONSchema7 } from "json-schema";
import type { ReactWidget } from "../widget-types";
import { booleanWidget } from "./Boolean";
import { dateWidget } from "./Date";
import { datetimeWidget } from "./DateTime";
import { emailWidget } from "./Email";
import { fallbackWidget } from "./Fallback";
import { imageWidget } from "./Image";
import { numberWidget } from "./Number";
import { passwordWidget } from "./Password";
import { radioWidget } from "./Radio";
import { referenceWidget } from "./Reference";
import { selectWidget } from "./Select";
import { stringWidget } from "./String";
import { textareaWidget } from "./Textarea";
import { timeWidget } from "./Time";
import { urlWidget } from "./Url";

const defaultWidgets: Record<WidgetKind, ReactWidget> = {
	image: imageWidget,
	reference: referenceWidget,
	password: passwordWidget,
	textarea: textareaWidget,
	radio: radioWidget,
	date: dateWidget,
	datetime: datetimeWidget,
	time: timeWidget,
	email: emailWidget,
	url: urlWidget,
	boolean: booleanWidget,
	number: numberWidget,
	select: selectWidget,
	string: stringWidget,
	fallback: fallbackWidget,
};

/** The built-in widget for a field — see `widgetKindOf` for the order. */
export function resolveWidget(
	schema: JSONSchema7,
	ui?: UIOptions,
): ReactWidget {
	return defaultWidgets[widgetKindOf(schema, ui)];
}
