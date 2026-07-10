/**
 * Public API of `@servicenow/slack-components`.
 *
 * Side-effect on import: registers the default widget catalog (the Slack
 * equivalent of the React/Ink adapters' catalog). Import this package once
 * before building or opening a schema-driven Slack modal.
 */

import { registerDefaultWidgets } from "./widgets/index";

registerDefaultWidgets();

export type {
	FieldSpec,
	Option,
	Tester,
	UIOptions,
	UISchema,
	WidgetContext,
	WidgetEntry,
} from "@servicenow/core-components";
/* ─── shared core re-exports for convenience ─── */
export {
	displayStringOf,
	hasOptions,
	hintOf,
	isDisabled,
	isDisplayMode,
	isEditable,
	isReadOnly,
	labelOf,
	matchFormat,
	matchKeyword,
	matchType,
	matchUiWidget,
	optionsOf,
	placeholderOf,
	walkSchema,
} from "@servicenow/core-components";
/* ─── bolt wiring ─── */
export { handleBlockAction } from "./bolt/handleBlockAction";
export { handleViewSubmission } from "./bolt/handleViewSubmission";
export {
	type OpenSchemaFormOptions,
	openSchemaForm,
} from "./bolt/openSchemaForm";
export { registerNowSchemaForm } from "./bolt/registerNowSchemaForm";
/* ─── form registry ─── */
export {
	clearSlackForms,
	DEFAULT_CALLBACK_ID,
	getSlackForm,
	registerSlackForm,
	type SlackFormDefinition,
	type SlackFormSubmitArgs,
} from "./form-registry";
/* ─── private_metadata round trip (escape hatch for manual view building) ─── */
export {
	decodePrivateMetadata,
	encodePrivateMetadata,
	type PrivateMetadata,
} from "./private-metadata";
/* ─── widget registry (escape hatch for custom widgets) ─── */
export {
	clearWidgets,
	dispatchWidget,
	registerWidget,
	setFallbackWidget,
} from "./registry";
/* ─── view building ─── */
export {
	type BuildSchemaViewInput,
	buildSchemaView,
} from "./view/buildSchemaView";
export {
	actionIdFor,
	blockIdFor,
	fieldNameFromBlockId,
} from "./view/field-ids";
export type {
	SlackActionValue,
	SlackWidget,
	SlackWidgetContext,
} from "./widget-types";
export { registerDefaultWidgets } from "./widgets/index";
