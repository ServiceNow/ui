/**
 * Loads a Glide form (schema + UI layout + record values + display values)
 * for a (table, sysId) pair via the core `loadGlideForm` GraphQL call.
 * Same contract as the React adapter's hook.
 *
 * Note: `loadGlideForm` relies on `sn-http-request`, which only resolves
 * inside a ServiceNow runtime. A plain-Node CLI won't have that backend, so
 * table mode is for Ink UIs hosted on-platform; offline CLIs use schema mode.
 */

import { type LoadGlideFormResult, loadGlideForm } from "@servicenow/ui-sdk";
import { useCallback, useEffect, useRef, useState } from "react";
import { useInstanceOptions } from "../components/InstanceProvider";

export type UseGlideFormState = {
	/**
	 * The loaded record. `null` until the first load succeeds, and again while a
	 * new `table` or `sysId` loads.
	 */
	form: LoadGlideFormResult | null;
	/** True from the first render until a load settles, and during every refetch. */
	loading: boolean;
	/** The last load or refetch failure's message. Cleared when a load starts. */
	error: string | null;
	/**
	 * Re-fetch the record from the server (e.g. after a save) and replace the
	 * form in place — keeps the current form visible while it refreshes, so
	 * server-recalculated fields (business rules, derived values) show up
	 * without blanking the screen. Never rejects: a failure sets `error`.
	 */
	refetch: () => Promise<void>;
};

export function useGlideForm(table: string, sysId?: string): UseGlideFormState {
	const instance = useInstanceOptions();
	const [form, setForm] = useState<LoadGlideFormResult | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	// Bumped by every load, so a slow earlier response can't overwrite a newer one.
	const requestId = useRef(0);

	const refetch = useCallback(async () => {
		const id = ++requestId.current;
		setLoading(true);
		setError(null);
		try {
			const result = await loadGlideForm({ table, sysId, instance });
			if (id === requestId.current) setForm(result);
		} catch (e: unknown) {
			if (id === requestId.current)
				setError(e instanceof Error ? e.message : String(e));
		} finally {
			if (id === requestId.current) setLoading(false);
		}
	}, [table, sysId, instance]);

	useEffect(() => {
		setForm(null);
		void refetch();
		return () => {
			requestId.current++;
		};
	}, [refetch]);

	return { form, loading, error, refetch };
}
