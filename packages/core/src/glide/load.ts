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
 * `toFormMessages(result)` normalizes the server's own messages into the shape
 * client validation produces, so a form renders both through one path.
 *
 * Drop down to `fetchFormLayout` / `recordValuesToData` / transformers
 * directly if you need finer control over the pipeline.
 */

import type { JSONSchema7 } from "json-schema";
import type { ValidationFormMessage } from "../validation/engine";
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

/* ─── server-pushed form messages ─── */

/**
 * The platform sends `"info"` / `"warning"` / `"error"`, defaulting to `"info"`
 * when a producer omits the level. Anything else (or nothing) is treated as
 * informational rather than dropped — the message text is still worth showing.
 */
function toMessageLevel(
	level: string | undefined,
): ValidationFormMessage["level"] {
	const normalized = (level ?? "").trim().toLowerCase();
	return normalized === "error" || normalized === "warning"
		? normalized
		: "info";
}

/** Named entities the platform's message templates actually emit. */
const ENTITIES: Record<string, string> = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: '"',
	apos: "'",
	nbsp: " ",
};

/**
 * Server form messages arrive as HTML fragments — the scope-conflict messages
 * (the only producer, see the note on {@link toFormMessages}) name the
 * application as an `<a href="sys_scope.do?sys_id=…">` link. Adapters render
 * message text as text, so the markup would otherwise be shown to the user
 * verbatim. Reduce it to its text content instead: the wording survives, the
 * link does not (following it needs a platform navigation host we don't have).
 */
function toPlainText(html: string): string {
	return html
		.replace(/<[^>]*>/g, "")
		.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, entity: string) => {
			const lower = entity.toLowerCase();
			if (lower.startsWith("#")) {
				const code = lower.startsWith("#x")
					? Number.parseInt(lower.slice(2), 16)
					: Number.parseInt(lower.slice(1), 10);
				// Past Unicode's last codepoint `fromCodePoint` throws, and this runs
				// on the form-load path — a malformed entity would take out the whole
				// render. Leave it as written instead.
				return Number.isNaN(code) || code > 0x10ffff
					? match
					: String.fromCodePoint(code);
			}
			return ENTITIES[lower] ?? match;
		})
		.replace(/\s+/g, " ")
		.trim();
}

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
 * > scope. A rule's `gs.addErrorMessage` is not reachable on the read path.
 *
 * {@link FormMessage.actions} is deliberately not mapped: acting on one means
 * driving a platform transaction (`set_transaction_scope`), which is out of
 * scope here. It stays on `result.formMessages` for a consumer that wants it.
 */
export function toFormMessages(
	result: LoadGlideFormResult,
): ValidationFormMessage[] {
	const messages: ValidationFormMessage[] = [];
	const lastError = toPlainText(result.meta.lastErrorMessage ?? "");
	if (lastError) messages.push({ message: lastError, level: "error" });
	for (const { message, level } of result.formMessages) {
		const text = toPlainText(message ?? "");
		if (text) messages.push({ message: text, level: toMessageLevel(level) });
	}
	return messages;
}
