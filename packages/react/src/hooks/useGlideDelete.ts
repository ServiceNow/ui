/**
 * Returns a `remove` handler that deletes a record via the Glide record API.
 * Used internally by <NowForm> in `table` mode to wire the default
 * Delete action; exposed for consumers who want to drive delete manually.
 *
 *     const { remove, status, error } = useGlideDelete('sys_user', sysId)
 *     <Button variant="negative" onClick={() => remove()}>Delete</Button>
 *
 * A business rule can block a delete just as it can block a save, so `error`
 * carries the normalized {@link GlideWriteError} — `error.message` is safe to
 * show, `error.kind === 'business-rule-abort'` identifies the block,
 * `error.detail` keeps the server's own text for logs, and
 * `error.serverMessages` holds what the rule said for itself.
 *
 * `remove` resolves with the messages from a delete the server *allowed* — the
 * record is gone, so nothing else carries them.
 *
 * `status` is a small state machine: 'idle' → 'deleting' → 'idle' (or 'error').
 */

import {
	deleteRecord,
	type GlideWriteError,
	readSessionMessages,
	toGlideWriteError,
	type ValidationFormMessage,
} from "@servicenow/ui-sdk";
import { useCallback, useState } from "react";
import { useInstanceOptions } from "../components/unstyled/NowInstanceProvider";

/**
 * `"deleting"` while a request is in flight, `"error"` after a rejected
 * delete until the next `remove`, `"idle"` otherwise.
 */
export type DeleteStatus = "idle" | "deleting" | "error";

export type UseGlideDeleteResult = {
	/**
	 * Delete the record. Resolves with what the rules that ran said, `[]` when
	 * they said nothing. Rejects with a `GlideWriteFailure` after setting `error`:
	 * an `Error` whose `.glideError` is the normalized `GlideWriteError` and
	 * whose `.cause` is the original error.
	 */
	remove: () => Promise<ValidationFormMessage[]>;
	status: DeleteStatus;
	/**
	 * The last failure: show `error.message`, branch on `error.kind`, and prefer
	 * `error.serverMessages` when a rule explained the refusal itself.
	 */
	error: GlideWriteError | null;
};

export function useGlideDelete(
	table: string,
	sysId: string,
): UseGlideDeleteResult {
	const instance = useInstanceOptions();
	const [status, setStatus] = useState<DeleteStatus>("idle");
	const [error, setError] = useState<GlideWriteError | null>(null);

	const remove = useCallback(async () => {
		setStatus("deleting");
		setError(null);
		try {
			const body = await deleteRecord({ table, sysId, instance });
			setStatus("idle");
			return readSessionMessages(body);
		} catch (e: unknown) {
			setStatus("error");
			setError(toGlideWriteError(e));
			throw e;
		}
	}, [table, sysId, instance]);

	return { remove, status, error };
}
