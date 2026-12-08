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
 * When `sysId` is a new-record sentinel (empty or `"-1"`), `submit` inserts a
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
 */

import {
	createRecordSubmitter,
	type GlideWriteError,
	type SaveRecordOptions,
	type SubmitResult,
	type SubmitStatus,
	saveRecord,
} from "@servicenow/ui-sdk";
import { useState, useSyncExternalStore } from "react";
import { useInstanceOptions } from "../components/unstyled/NowInstanceProvider";

export type { SubmitResult, SubmitStatus };

export type UseGlideSubmitResult = {
	/**
	 * Insert (`sysId` is `""` or `"-1"`) or update the record. Rejects after
	 * setting `error`.
	 */
	submit: (data: Record<string, unknown>) => Promise<SubmitResult>;
	status: SubmitStatus;
	/**
	 * The last failure: show `error.message`, branch on `error.kind`, and prefer
	 * `error.serverMessages` when a rule explained the refusal itself.
	 */
	error: GlideWriteError | null;
};

export function useGlideSubmit(
	table: string,
	sysId: string,
	options: SaveRecordOptions = {},
): UseGlideSubmitResult {
	const instance = useInstanceOptions();
	const inputs = {
		table,
		sysId,
		instance,
		ignoreFields: options.ignoreFields,
		baseline: options.baseline,
		save: saveRecord,
	};
	const [submitter] = useState(() => createRecordSubmitter(inputs));
	// Callers derive `ignoreFields` and `baseline` from a schema and a loaded
	// record, so they hand over fresh objects every render. Handing them to the
	// submitter during render (it notifies nobody) keeps `submit` stable, and
	// is a deliberate choice over syncing in an effect: a `submit` fired in the
	// same commit as a fresh `baseline` would otherwise read the previous
	// render's inputs and compare against a stale record.
	submitter.setInputs(inputs);

	const { status, error } = useSyncExternalStore(
		submitter.subscribe,
		submitter.getState,
		submitter.getState,
	);
	return { submit: submitter.submit, status, error };
}
