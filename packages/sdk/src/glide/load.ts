/**
 * High-level loader for Glide form data.
 *
 *     const result = await loadGlideForm({ table: 'sys_user', sysId })
 *     // result.schema   — JSONSchema7
 *     // result.ui       — UISchema with .layout.sections populated
 *     // result.data     — typed record values
 *     // result.displayValues — per-field resolved labels
 *     // result.meta     — modCount + auth flags + last error
 *     // result.formMessages / result.fieldMessages — server-pushed UI state
 *
 * `toFormMessages(result)` normalizes the server's own messages into the shape
 * client validation produces, so a form renders both through one path.
 *
 * Drop down to `fetchFormLayout` / `recordValuesToData` / transformers
 * directly if you need finer control over the pipeline.
 */

import type { JSONSchema7 } from "json-schema";
import type { ValidationFormMessage } from "../validation/engine";
import {
	type FetchFormDataOptions,
	type FormActionsResult,
	fetchFormData,
} from "./api";
import {
	dataToWriteValues,
	recordValuesToData,
	recordValuesToDisplayValues,
} from "./coerce";
import {
	STRIP_MARKUP_DEFAULT,
	stripMessageHtml,
	toMessageLevel,
} from "./messages";
import { isNewRecord } from "./sys-id";
import {
	formLayoutToJsonSchema,
	formLayoutToUiSchema,
	hiddenFieldNames,
	type UISchema,
} from "./transform";
import type {
	DataLookupField,
	FieldMessage,
	FormLayout,
	FormMessage,
} from "./types";

/** @category Form API */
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

/** @category Form API */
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

/**
 * What to load: `table`, the record's `sysId`, and the form `view`, `query`
 * and parent context.
 *
 * @category Form API
 */
export type LoadGlideFormOptions = FetchFormDataOptions;

/**
 * Fetch the schema + layout + record values for a Glide table and record.
 * Omit `sysId` (or pass `""` or `"-1"`) to load the table's create form, with
 * its default values — see {@link isNewRecord}.
 *
 * @category Form API
 */
export async function loadGlideForm(
	options: LoadGlideFormOptions,
): Promise<LoadGlideFormResult> {
	const { layout, dataLookupFields, actions } = await fetchFormData(options);
	// A hidden field isn't in the schema, so leave its value out too: a save
	// sends every field in `data`, and the user never saw this one.
	const hidden = hiddenFieldNames(layout);
	const recordValues = (layout.recordValues ?? []).filter(
		(rv) => !hidden.has(rv.name),
	);
	// Except on a create form, where the insert is the only way a prefilled
	// hidden value (a related list's parent, say) reaches the record.
	const prefilled = isNewRecord(options.sysId)
		? hiddenWriteValues(layout, hidden)
		: {};

	return {
		schema: formLayoutToJsonSchema(layout),
		ui: formLayoutToUiSchema(layout),
		data: {
			...recordValuesToData(recordValues, layout.elementsData),
			...prefilled,
		},
		displayValues: recordValuesToDisplayValues(recordValues),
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

/**
 * The hidden fields' values, already in write form, because the schema a save
 * converts with has no entry for them.
 */
function hiddenWriteValues(
	layout: FormLayout,
	hidden: Set<string>,
): Record<string, unknown> {
	const elementsData = (layout.elementsData ?? []).filter((el) =>
		hidden.has(el.name),
	);
	const values = (layout.recordValues ?? []).filter((rv) =>
		hidden.has(rv.name),
	);
	return dataToWriteValues(
		recordValuesToData(values, elementsData),
		formLayoutToJsonSchema({ ...layout, elementsData, fieldStates: [] }),
	);
}

/* ─── server-pushed form messages ─── */

/**
 * Normalize the messages the server attached to a form load into the same
 * shape client validation produces, so an adapter renders both through one
 * path. The record's `lastErrorMessage` comes first (it reports a failure);
 * `formMessages` follow in server order. Empty messages are dropped.
 *
 * > These are **not** business-rule messages. `formMessages` only ever carries
 * > `ScopeConflictMessageEvaluator` output — the platform filters every other
 * > evaluator out of the extension point — so this is usually empty, and is
 * > non-empty mainly for an admin editing a record in another application's
 * > scope. A rule's `gs.addErrorMessage` is not reachable on the read path; it
 * > is reachable on the write path, via `readSessionMessages`.
 *
 * @category Form API
 */
export function toFormMessages(
	result: LoadGlideFormResult,
	options: ToFormMessagesOptions = {},
): ValidationFormMessage[] {
	const { stripMarkup = STRIP_MARKUP_DEFAULT } = options;
	const reduce = (raw: string) =>
		stripMarkup ? stripMessageHtml(raw) : raw.trim();
	const messages: ValidationFormMessage[] = [];
	const lastError = reduce(result.meta.lastErrorMessage ?? "");
	if (lastError) messages.push({ message: lastError, level: "negative" });
	for (const { message, level } of result.formMessages) {
		const text = reduce(message ?? "");
		if (text) messages.push({ message: text, level: toMessageLevel(level) });
	}
	return messages;
}

/** @category Form API */
export type ToFormMessagesOptions = {
	/**
	 * Reduce each message to its text content. On by default: a scope conflict
	 * names the application as an anchor, and a surface rendering text would
	 * otherwise show the markup verbatim.
	 *
	 * @default true
	 */
	stripMarkup?: boolean;
};
