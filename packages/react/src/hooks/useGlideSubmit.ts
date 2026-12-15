/**
 * Returns a `submit` function that persists the form's data via the Glide
 * record API. Used internally by <NowForm> in `table` mode; exposed
 * for consumers who want to drive submit manually.
 *
 *     const { submit, status, error } = useGlideSubmit('sys_user', sysId)
 *     <NowForm
 *       schema={...}
 *       data={...}
 *       onChange={...}
 *       actions={{ submit: { onSubmit: (e) => submit(e.data) } }}
 *     />
 *
 * When `sysId` is omitted or a new-record sentinel (`""` or `"-1"`), `submit` inserts a
 * new record and resolves with its `sysId`; otherwise it updates in place.
 *
 * A save can end three ways, and the caller needs to tell them apart:
 *
 *   - **rejected** — a business rule aborted the write, or an ACL denied it.
 *     `submit` throws; `error` holds a {@link GlideWriteError} whose `message`
 *     is safe to show, whose `detail` keeps the server's own text, and whose
 *     `serverMessages` carry what the rule itself said.
 *   - **partial** — the row was written, but the server did not keep every value
 *     that was submitted (a rule overwrote them, or rejected a field outright).
 *     `submit` resolves with `status: 'partial'`, the per-field reasons, and the
 *     values the server actually stored. This looks like success on the wire, so
 *     without it a form would close over silently-discarded edits.
 *   - **success** — everything was stored as submitted.
 *
 * Any of the three can carry `serverMessages`.
 *
 * `status` is a small state machine: 'idle' → 'saving' → 'idle' (or 'error').
 *
 * `options` tunes the comparison that detects a partial save: `ignoreFields` for
 * fields whose stored value legitimately differs from what was submitted (journal
 * fields, chiefly), and `baseline` — the record as loaded — so untouched fields the
 * server derives aren't mistaken for discarded input. `<NowForm>` supplies both
 * from its own schema and loaded record.
 *
 * Set `inputDisplayValue` for data from `loadGlideForm`, whose date-times are in the user's time zone.
 */

import {
	type FieldWriteError,
	type GlideWriteError,
	type SaveRecordOptions,
	saveRecord,
	toGlideWriteError,
	type ValidationFormMessage,
} from "@servicenow/ui-sdk";
import { useCallback, useRef, useState } from "react";
import { useInstanceOptions } from "../components/unstyled/NowInstanceProvider";

/** `"error"` lasts until the next `submit`. */
export type SubmitStatus = "idle" | "saving" | "error";

/** Result of a save. */
export type SubmitResult = {
	/** The new record's sys_id, on insert. Absent on update. */
	sysId?: string;
	/** `'partial'` when the server didn't keep every submitted value. */
	status: "success" | "partial";
	/**
	 * Per-field reasons, keyed by field name, ready to merge into a form's
	 * inline errors.
	 */
	fieldErrors: Record<string, string[]>;
	/** The same reasons with their full detail (submitted vs. stored value). */
	fieldWriteErrors: FieldWriteError[];
	/** Stored values for the fields the server changed. */
	serverValues: Record<string, string>;
	/**
	 * What the rules that ran said, via `gs.addInfoMessage`. Not a failure
	 * signal: a rule may narrate a save it allowed.
	 */
	serverMessages: ValidationFormMessage[];
};

export type UseGlideSubmitResult = {
	/**
	 * Insert (`sysId` omitted, `""` or `"-1"`) or update the record. Rejects
	 * after setting `error`.
	 */
	submit: (data: Record<string, unknown>) => Promise<SubmitResult>;
	status: SubmitStatus;
	/**
	 * The last failure: show `error.message`, branch on `error.kind`, and prefer
	 * `error.serverMessages` when a rule explained the refusal itself.
	 */
	error: GlideWriteError | null;
};

/** The save options `useGlideSubmit` passes through: all but the record and its values. */
export type UseGlideSubmitOptions = Pick<
	SaveRecordOptions,
	"ignoreFields" | "baseline" | "inputDisplayValue"
>;

export function useGlideSubmit(
	table: string,
	sysId?: string,
	options: UseGlideSubmitOptions = {},
): UseGlideSubmitResult {
	const instance = useInstanceOptions();
	const [status, setStatus] = useState<SubmitStatus>("idle");
	const [error, setError] = useState<GlideWriteError | null>(null);

	// Callers derive these from a schema and a loaded record, so they hand over
	// fresh objects every render. Read them through a ref so `submit` keeps a
	// stable identity instead of invalidating every consumer that depends on it.
	//
	// Assigning during render is a deliberate choice over syncing in an effect,
	// not an oversight: a `submit` fired in the same commit as a fresh `baseline`
	// would otherwise read the previous render's options and compare against a
	// stale record. Nothing here depends on the assignment surviving a discarded
	// render, so a re-run just writes the same value again.
	const optionsRef = useRef(options);
	optionsRef.current = options;

	const submit = useCallback(
		async (data: Record<string, unknown>): Promise<SubmitResult> => {
			setStatus("saving");
			setError(null);
			try {
				const {
					ignoreFields = [],
					baseline,
					inputDisplayValue,
				} = optionsRef.current;
				const result = await saveRecord({
					table,
					sysId,
					payload: data,
					ignoreFields,
					...(baseline ? { baseline } : {}),
					...(inputDisplayValue ? { inputDisplayValue } : {}),
					instance,
				});
				const fieldErrors: Record<string, string[]> = {};
				for (const fe of result.fieldErrors) {
					fieldErrors[fe.field] = [
						...(fieldErrors[fe.field] ?? []),
						fe.message,
					];
				}
				setStatus("idle");
				return {
					...(result.sysId ? { sysId: result.sysId } : {}),
					status: result.status,
					fieldErrors,
					fieldWriteErrors: result.fieldErrors,
					serverValues: result.serverValues,
					serverMessages: result.serverMessages,
				};
			} catch (e: unknown) {
				setStatus("error");
				setError(toGlideWriteError(e));
				throw e;
			}
		},
		[table, sysId, instance],
	);

	return { submit, status, error };
}
