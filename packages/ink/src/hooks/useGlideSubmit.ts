/**
 * Returns a `submit` function that persists the form's data via the Glide
 * record API. Used internally by <NowForm> in `table` mode; exposed for
 * consumers who want to drive submit manually. Same contract as the React
 * adapter's hook — both bind the SDK's `createRecordSubmitter` — so a new
 * record (`sysId` `""` or `"-1"`) is inserted, a partial save resolves with
 * `status: "partial"`, and `error` is a normalized `GlideWriteError`.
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
import { useInstanceOptions } from "../components/InstanceProvider";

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
