/**
 * Keeps a dependent choice field's options in sync with its controlling field.
 *
 * A dependent choice list (e.g. `incident.subcategory`, scoped by `category`)
 * ships its initial, already-filtered options in the loaded schema. When the
 * controlling field changes, those options go stale — this hook re-fetches the
 * filtered list from the server (`choiceDataRetriever`) and, if the field's
 * current value is no longer valid for the new list, clears it (matching the
 * platform's behavior).
 *
 *     const { options, loading } = useDependentChoices({
 *         schema: ctx.schema, field: ctx.name, value, table, sysId,
 *         formData: data, onClear: () => ctx.setValue(""),
 *     })
 *
 * For a non-dependent field (or in schema mode, no `table`) the hook is inert:
 * it returns the schema's static options and never calls the server.
 */

import {
	fetchChoiceData,
	getDependentField,
	type Option,
	optionsOf,
} from "@servicenow/ui-sdk";
import type { JSONSchema7 } from "json-schema";
import { useEffect, useMemo, useRef, useState } from "react";
import { useInstanceOptions } from "../components/unstyled/NowInstanceProvider";

export type UseDependentChoicesOptions = {
	/** The choice field's JSON Schema: source of the static options and of the controlling field's name. */
	schema: JSONSchema7;
	/** This field's name. */
	field: string;
	/** This field's current value, checked against a refreshed list. An empty string is never cleared. */
	value: string;
	/** Parent record table. When absent (schema mode), the hook is inert. */
	table?: string;
	/** Parent record sys_id, sent with the refresh request. A change doesn't trigger a refetch. */
	sysId?: string;
	/** Live form values. Only the controlling field's entry is read, coerced with `String()` (`undefined`/`null` become `""`). */
	formData?: Record<string, unknown>;
	/**
	 * Clear this field's value. Called when the controlling field changes and
	 * the current value is no longer one of the refreshed options.
	 */
	onClear?: () => void;
	/**
	 * Report the effective option list back to the form (`ctx.setOptions`), so
	 * validation checks the live, re-fetched set for a dependent field instead
	 * of the schema's load-time static one. Called after mount and whenever the
	 * options or this callback's identity change. Never called for a
	 * non-dependent field.
	 */
	onOptionsChange?: (options: Option[]) => void;
};

export type UseDependentChoicesResult = {
	/** Effective options: the refreshed list when dependent, else the schema's. */
	options: Option[];
	/** True while a dependent refresh is in flight. Always `false` for a non-dependent field or in schema mode. */
	loading: boolean;
};

export function useDependentChoices({
	schema,
	field,
	value,
	table,
	sysId,
	formData,
	onClear,
	onOptionsChange,
}: UseDependentChoicesOptions): UseDependentChoicesResult {
	const instance = useInstanceOptions();
	const baseOptions = useMemo(() => optionsOf(schema), [schema]);
	const dependentField = useMemo(() => getDependentField(schema), [schema]);
	const controllingValue = dependentField
		? String(formData?.[dependentField] ?? "")
		: "";

	// Server-refreshed options once the controlling field changes; null means
	// "use the schema's static options" (the initial, server-filtered set).
	const [fetched, setFetched] = useState<Option[] | null>(null);
	const [loading, setLoading] = useState(false);

	// Read the latest value / onClear inside the effect without making them
	// effect deps — only a controlling-field change should drive a refetch.
	const valueRef = useRef(value);
	valueRef.current = value;
	const onClearRef = useRef(onClear);
	onClearRef.current = onClear;

	// The controlling value at the last settled state. `null` until the first
	// effect run, so the initial mount establishes a baseline without fetching
	// (the schema already carries the correct, server-filtered options).
	const prevControlling = useRef<string | null>(null);
	const reqId = useRef(0);

	useEffect(() => {
		if (!table || !dependentField) return;

		if (prevControlling.current === null) {
			prevControlling.current = controllingValue;
			return;
		}
		if (controllingValue === prevControlling.current) return;
		prevControlling.current = controllingValue;

		const id = ++reqId.current;
		setLoading(true);
		fetchChoiceData({
			table,
			field,
			sysId,
			serializedChanges: JSON.stringify({
				[dependentField]: controllingValue,
			}),
			instance,
		})
			.then((opts) => {
				if (id !== reqId.current) return;
				setFetched(opts);
				const current = valueRef.current;
				if (current && !opts.some((o) => o.value === current)) {
					onClearRef.current?.();
				}
			})
			.catch(() => {
				// On failure, fall back to the static schema options rather than
				// stranding the field with a stale dependent set.
				if (id !== reqId.current) return;
				setFetched(null);
			})
			.finally(() => {
				if (id === reqId.current) setLoading(false);
			});
	}, [table, field, sysId, dependentField, controllingValue, instance]);

	const options = fetched ?? baseOptions;

	// Report the live, re-fetched list for dependent fields so validation
	// checks it instead of the schema's load-time static options. Both Select
	// and Radio need this — it lives here once instead of copy-pasted in both.
	useEffect(() => {
		if (dependentField) onOptionsChange?.(options);
	}, [dependentField, onOptionsChange, options]);

	return { options, loading };
}
