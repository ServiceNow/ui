/**
 * Returns an `onSubmit` handler that persists the form's data via the Glide
 * record API. Used internally by <NowForm> in `table` mode; exposed
 * for consumers who want to drive submit manually. Mirrors the React
 * adapter's hook.
 */

import { updateRecord } from "@servicenow/core-components";
import { useCallback, useState } from "react";
import { useInstanceOptions } from "../components/InstanceProvider";

export type SubmitStatus = "idle" | "saving" | "error";

export type UseGlideSubmitResult = {
	submit: (data: Record<string, unknown>) => Promise<void>;
	status: SubmitStatus;
	error: string | null;
};

export function useGlideSubmit(
	table: string,
	sysId: string,
): UseGlideSubmitResult {
	const instance = useInstanceOptions();
	const [status, setStatus] = useState<SubmitStatus>("idle");
	const [error, setError] = useState<string | null>(null);

	const submit = useCallback(
		async (data: Record<string, unknown>) => {
			setStatus("saving");
			setError(null);
			try {
				await updateRecord({ table, sysId, payload: data, instance });
				setStatus("idle");
			} catch (e: unknown) {
				setStatus("error");
				setError(e instanceof Error ? e.message : String(e));
				throw e;
			}
		},
		[table, sysId, instance],
	);

	return { submit, status, error };
}
