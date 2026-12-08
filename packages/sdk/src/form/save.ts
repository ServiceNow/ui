/**
 * What a form does with a save's outcome — framework-free, so every adapter
 * reports a partially kept save the same way.
 */

import type { JSONSchema7 } from "json-schema";
import {
	type FieldWriteError,
	isJournalInternalType,
	type SaveRecordResult,
} from "../glide/api";
import type { ValidationFormMessage } from "../validation/engine";
import type { FieldSpec } from "../walk";
import { fieldLabel } from "./fields";

/**
 * The journal fields (`work_notes`, `comments`) of an object schema, by their
 * `x-snc-internal-type`. A journal write succeeds but reads back empty — the
 * text lands in `sys_journal_field`, not the record's column — so these
 * belong in {@link SaveRecordOptions.ignoreFields}.
 *
 * @category Form Model
 */
export function journalFieldsOf(schema: JSONSchema7 | undefined): string[] {
	return Object.entries(
		(schema?.properties ?? {}) as Record<string, JSONSchema7>,
	)
		.filter(([, prop]) =>
			isJournalInternalType(
				(prop as Record<string, unknown>)["x-snc-internal-type"] as
					| string
					| undefined,
			),
		)
		.map(([name]) => name);
}

/**
 * Per-field write errors grouped by field name, ready to merge into a form's
 * inline errors.
 *
 * @category Form Model
 */
export function groupFieldErrors(
	errors: readonly FieldWriteError[],
): Record<string, string[]> {
	const byField: Record<string, string[]> = {};
	for (const fe of errors) {
		byField[fe.field] = [...(byField[fe.field] ?? []), fe.message];
	}
	return byField;
}

/**
 * What a form has to show about a save that the server didn't keep in full.
 *
 * @category Form Model
 */
export type SaveOutcome = {
	/** Per-field reasons, ready to merge into the inline errors. */
	fieldErrors: Record<string, string[]>;
	/** Fields the server stored with a different value than was submitted. */
	replacedFields: string[];
	/** What the rules that ran said, in their own words. */
	serverMessages: ValidationFormMessage[];
};

/**
 * The {@link SaveOutcome} of a save, or `undefined` when the server kept
 * everything it was sent and said nothing — the common case. Messages count
 * as something to report: a rule can narrate a save it allowed, and that
 * wording is only in this response.
 *
 * @category Form Model
 */
export function toSaveOutcome(
	result: Pick<SaveRecordResult, "status" | "fieldErrors" | "serverMessages">,
): SaveOutcome | undefined {
	if (result.status === "success" && result.serverMessages.length === 0)
		return undefined;
	return {
		fieldErrors: groupFieldErrors(result.fieldErrors),
		// Every reported field is one that was submitted and stored differently —
		// the case the user has no other way to notice.
		replacedFields: result.fieldErrors.map((fe) => fe.field),
		serverMessages: result.serverMessages,
	};
}

/**
 * The caution text for a save whose values a business rule replaced, naming
 * the fields by the labels the user knows them by.
 *
 * @category Form Model
 */
export function replacedFieldsMessage(
	fields: readonly FieldSpec[],
	replaced: readonly string[],
): string {
	return `Saved, but the server replaced what you entered for: ${replaced
		.map((name) => fieldLabel(fields, name))
		.join(", ")}`;
}

/**
 * A message bucket's effective `stripMarkup`: an explicit per-bucket setting
 * always wins; otherwise a form-wide `allowDangerousMarkup` turns stripping
 * off, and `undefined` leaves the bucket's own default.
 *
 * @category Form Model
 */
export function resolveStripMarkup(
	explicit: boolean | undefined,
	allowDangerousMarkup: boolean | undefined,
): boolean | undefined {
	return explicit ?? (allowDangerousMarkup ? false : undefined);
}
