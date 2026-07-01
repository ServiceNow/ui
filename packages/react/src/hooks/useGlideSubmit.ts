/**
 * Returns an `onSubmit` handler that persists the form's data via the Glide
 * record API. Used internally by <NowSchemaForm> in `table` mode; exposed
 * for consumers who want to drive submit manually.
 *
 *     const { submit, status, error } = useGlideSubmit('sys_user', sysId)
 *     <NowSchemaForm schema={...} data={...} onChange={...} onSubmit={submit} />
 *
 * When `sysId` is a new-record sentinel (empty or `"-1"`), `submit` inserts a
 * new record and resolves with its `sysId`; otherwise it updates in place and
 * resolves with no `sysId`.
 *
 * `status` is a small state machine: 'idle' → 'saving' → 'idle' (or 'error').
 */

import { insertRecord, updateRecord } from "@servicenow/core-components";
import { useCallback, useState } from "react";

export type SubmitStatus = "idle" | "saving" | "error";

/** Result of a save: carries the new `sysId` on insert, empty on update. */
export type SubmitResult = { sysId?: string };

export type UseGlideSubmitResult = {
	submit: (data: Record<string, unknown>) => Promise<SubmitResult>;
	status: SubmitStatus;
	error: string | null;
};

/** A missing or `"-1"` sys_id means "new record" — save inserts instead of updates. */
function isNewRecord(sysId: string): boolean {
	return !sysId || sysId === "-1";
}

export function useGlideSubmit(
	table: string,
	sysId: string,
): UseGlideSubmitResult {
	const [status, setStatus] = useState<SubmitStatus>("idle");
	const [error, setError] = useState<string | null>(null);

	const submit = useCallback(
		async (data: Record<string, unknown>): Promise<SubmitResult> => {
			setStatus("saving");
			setError(null);
			try {
				let result: SubmitResult = {};
				if (isNewRecord(sysId)) {
					const created = await insertRecord(table, data);
					result = { sysId: created.sys_id };
				} else {
					await updateRecord(table, sysId, data);
				}
				setStatus("idle");
				return result;
			} catch (e: unknown) {
				setStatus("error");
				setError(e instanceof Error ? e.message : String(e));
				throw e;
			}
		},
		[table, sysId],
	);

	return { submit, status, error };
}
