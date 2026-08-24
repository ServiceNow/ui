/**
 * Returns a `remove` handler that deletes a record via the Glide record API.
 * Used internally by <NowForm> in `table` mode to wire the default
 * Delete action; exposed for consumers who want to drive delete manually.
 *
 *     const { remove, status, error } = useGlideDelete('sys_user', sysId)
 *     <Button variant="danger" onClick={() => remove()}>Delete</Button>
 *
 * A business rule can block a delete just as it can block a save, so `error`
 * carries the normalized {@link GlideWriteError} — `error.message` is safe to
 * show, `error.kind === 'business-rule-abort'` identifies the block, and
 * `error.detail` keeps the server's own text for logs.
 *
 * `status` is a small state machine: 'idle' → 'deleting' → 'idle' (or 'error').
 */

import {
	deleteRecord,
	type GlideWriteError,
	toGlideWriteError,
} from "@servicenow/core-components";
import { useCallback, useState } from "react";
import { useInstanceOptions } from "../components/unstyled/NowInstanceProvider";

export type DeleteStatus = "idle" | "deleting" | "error";

export type UseGlideDeleteResult = {
	remove: () => Promise<void>;
	status: DeleteStatus;
	/** The last failure: show `error.message`, branch on `error.kind`. */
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
			await deleteRecord(table, sysId, instance);
			setStatus("idle");
		} catch (e: unknown) {
			setStatus("error");
			setError(toGlideWriteError(e));
			throw e;
		}
	}, [table, sysId, instance]);

	return { remove, status, error };
}
