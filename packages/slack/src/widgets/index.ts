/**
 * Default widget catalog for the Slack adapter. Mirrors the React/Ink
 * adapters' catalog (same testers, same ranks) so a schema dispatches to an
 * equivalent widget across every renderer.
 *
 * Imported for its side effect by `../index.ts`, or call
 * `registerDefaultWidgets()` yourself after `clearWidgets()` to rebuild a
 * pristine catalog.
 */

import { registerWidget, setFallbackWidget } from "../registry";
import { booleanTester, booleanWidget } from "./Boolean";
import { fallbackWidget } from "./Fallback";
import { numberTester, numberWidget } from "./Number";
import { selectTester, selectWidget } from "./Select";
import { stringTester, stringWidget } from "./String";
import { textareaTester, textareaWidget } from "./Textarea";

export function registerDefaultWidgets(): void {
	registerWidget({ tester: stringTester, widget: stringWidget });
	registerWidget({ tester: booleanTester, widget: booleanWidget });
	registerWidget({ tester: numberTester, widget: numberWidget });
	registerWidget({ tester: selectTester, widget: selectWidget });
	registerWidget({ tester: textareaTester, widget: textareaWidget });
	setFallbackWidget(fallbackWidget);
}
