/**
 * High-level loader for Glide form data.
 *
 *     const result = await loadGlideForm('sys_user', sysId)
 *     // result.schema   — JSONSchema7
 *     // result.ui       — UISchema with .layout.sections populated
 *     // result.data     — typed record values
 *     // result.displayValues — per-field resolved labels
 *     // result.meta     — modCount + auth flags + last error
 *     // result.formMessages / result.fieldMessages — server-pushed UI state
 *
 * Drop down to `fetchFormLayout` / `recordValuesToData` / transformers
 * directly if you need finer control over the pipeline.
 */

import type { JSONSchema7 } from "json-schema";
import {
	type FormActionsResult,
	type FormQueryVariables,
	fetchFormData,
} from "./api";
import { recordValuesToData, recordValuesToDisplayValues } from "./coerce";
import {
	formLayoutToJsonSchema,
	formLayoutToUiSchema,
	type UISchema,
} from "./transform";
import type { DataLookupField, FieldMessage, FormMessage } from "./types";

export type LoadGlideFormResult = {
	schema: JSONSchema7;
	ui: UISchema;
	data: Record<string, unknown>;
	displayValues: Record<string, string>;
	meta: LoadGlideFormMeta;
	formMessages: FormMessage[];
	fieldMessages: FieldMessage[];
	/**
	 * Fields driven by data-lookup definitions (e.g. `impact`/`urgency` →
	 * `priority`). Empty when the table has none. Feed these to a data-lookup
	 * runner to recompute derived fields as the user edits.
	 */
	dataLookupFields: DataLookupField[];
	/**
	 * Platform UI actions (Save, Resolve, …) fetched in the same round-trip as
	 * the layout. `null` when the instance doesn't expose the `uiActions`
	 * backend — fall back to {@link fetchFormActions} for those.
	 */
	actions: FormActionsResult | null;
};

export type LoadGlideFormMeta = {
	sysId: string;
	/** Optimistic-concurrency token. Send back on save to detect write conflicts. */
	modCount: number;
	baseTable: string;
	canRead: boolean;
	isValid: boolean;
	lastErrorMessage: string;
	/** The record's serialized state — pass to data-lookup / reference calls. */
	encodedRecord: string;
};

export type LoadGlideFormOptions = Omit<FormQueryVariables, "table" | "sysId">;

/**
 * Fetch the schema + layout + record values for a Glide table (and
 * optionally a record). Omit `sysId` to request the empty form layout
 */
export async function loadGlideForm(
	table: string,
	sysId?: string,
	options: LoadGlideFormOptions = {},
): Promise<LoadGlideFormResult> {
	const { layout, dataLookupFields, actions } = await fetchFormData({
		table,
		sysId,
		...options,
	});

	return {
		schema: formLayoutToJsonSchema(layout),
		ui: formLayoutToUiSchema(layout),
		data: recordValuesToData(layout.recordValues, layout.elementsData),
		displayValues: recordValuesToDisplayValues(layout.recordValues),
		actions,
		meta: {
			sysId: layout.sysId,
			modCount: layout.recordMetadata?.modCount ?? 0,
			baseTable: layout.baseTable,
			canRead: layout.canReadRecord,
			isValid: layout.isValidRecord,
			lastErrorMessage: layout.lastErrorMessage,
			encodedRecord: layout.encodedRecord ?? "",
		},
		formMessages: layout.formMessages ?? [],
		fieldMessages: layout.fieldMessages ?? [],
		dataLookupFields,
	};
}
