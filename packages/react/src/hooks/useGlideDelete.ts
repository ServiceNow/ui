/**
 * Returns a `remove` handler that deletes a record via the Glide record API.
 * Used internally by <NowSchemaForm> in `table` mode to wire the default
 * Delete action; exposed for consumers who want to drive delete manually.
 *
 *     const { remove, status, error } = useGlideDelete('sys_user', sysId)
 *     <Button variant="danger" onClick={() => remove()}>Delete</Button>
 *
 * `status` is a small state machine: 'idle' → 'deleting' → 'idle' (or 'error').
 */

import { deleteRecord } from "@servicenow/core-components";
import { useCallback, useState } from "react";

export type DeleteStatus = "idle" | "deleting" | "error";

export type UseGlideDeleteResult = {
	remove: () => Promise<void>;
	status: DeleteStatus;
	error: string | null;
};

export function useGlideDelete(
	table: string,
	sysId: string,
): UseGlideDeleteResult {
	const [status, setStatus] = useState<DeleteStatus>("idle");
	const [error, setError] = useState<string | null>(null);

	const remove = useCallback(async () => {
		setStatus("deleting");
		setError(null);
		try {
			await deleteRecord(table, sysId);
			setStatus("idle");
		} catch (e: unknown) {
			setStatus("error");
			setError(e instanceof Error ? e.message : String(e));
			throw e;
		}
	}, [table, sysId]);

	return { remove, status, error };
}
