import {
	fetchChoiceData,
	getDependentField,
	hasOptions,
	type LoadGlideFormResult,
	type Option,
	optionsOf,
	withOptions,
} from "@servicenow/ui-sdk";
import type { JSONSchema7 } from "json-schema";
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { useInstanceOptions } from "../components/unstyled/NowInstanceProvider";

export type UseDependentChoicesOptions = {
	/** Table of the loaded record. */
	table: string;
	/** Sys_id of the loaded record, sent with each refresh request. */
	sysId?: string;
	/** The form as `useGlideForm` loaded it. Its choices match its own `data`. */
	form: LoadGlideFormResult | null;
	/** Current form values. */
	data: Record<string, unknown>;
	/** Clear a field whose value is not one of its refreshed choices. */
	onClear: (field: string) => void;
};

type Dependent = { field: string; controllingField: string };
type ChangedDependent = Dependent & { controllingValue: string };
type Refreshed = {
	form: LoadGlideFormResult;
	controllingValue: string;
	options: Option[] | null;
};

/** A dependent choice field whose choices for the current value are not ready. */
export type PendingChoices = Dependent & { status: "loading" | "failed" };

export type DependentChoices = {
	/** `form` with the current choices of each dependent choice field. */
	form: LoadGlideFormResult | null;
	/** Fields whose choices are loading or did not load, which block a save. */
	pending: PendingChoices[];
};

const choiceValue = (
	record: Record<string, unknown> | undefined,
	name: string,
) => String(record?.[name] ?? "");

function dependentChoiceFields(form: LoadGlideFormResult | null): Dependent[] {
	const properties = form?.schema.properties ?? {};
	return Object.entries(properties).flatMap(([field, prop]) => {
		if (typeof prop !== "object" || !hasOptions(prop)) return [];
		const controllingField = getDependentField(prop);
		return controllingField ? [{ field, controllingField }] : [];
	});
}

/**
 * Keeps the choices of each dependent choice field in a loaded form current.
 * Returns `form` with refreshed choices for each field whose controlling value
 * differs from the loaded record, and the fields whose choices are not ready.
 * A field is disabled until its choices load.
 */
export function useDependentChoices({
	table,
	sysId,
	form,
	data,
	onClear,
}: UseDependentChoicesOptions): DependentChoices {
	const instance = useInstanceOptions();
	const dependents = useMemo(() => dependentChoiceFields(form), [form]);
	const changedKey = JSON.stringify(
		dependents
			.map((d) => ({
				...d,
				controllingValue: choiceValue(data, d.controllingField),
			}))
			.filter(
				(d) =>
					d.controllingValue !== choiceValue(form?.data, d.controllingField),
			),
	);
	const changed = useMemo(
		() => JSON.parse(changedKey) as ChangedDependent[],
		[changedKey],
	);

	const [refreshed, setRefreshed] = useState<Record<string, Refreshed>>({});
	const requests = useRef(new Map<string, Omit<Refreshed, "options">>());

	const clearIfNotIn = useEffectEvent((field: string, options: Option[]) => {
		const value = choiceValue(data, field);
		if (value && !options.some((o) => o.value === value)) onClear(field);
	});

	const clearIfNotLoadedChoice = useEffectEvent((field: string) => {
		if (!form || choiceValue(data, field) === choiceValue(form.data, field))
			return;
		const prop = form.schema.properties?.[field] as JSONSchema7;
		clearIfNotIn(field, optionsOf(prop));
	});

	useEffect(() => {
		const pending = requests.current;
		return () => pending.clear();
	}, []);

	useEffect(() => {
		for (const [field, request] of requests.current) {
			const isChanged = changed.some((c) => c.field === field);
			if (request.form === form && isChanged) continue;
			requests.current.delete(field);
			if (request.form !== form) continue;
			clearIfNotLoadedChoice(field);
			setRefreshed(({ [field]: _, ...rest }) => rest);
		}
		if (!form) return;
		for (const { field, controllingField, controllingValue } of changed) {
			const latest = requests.current.get(field);
			if (latest?.form === form && latest.controllingValue === controllingValue)
				continue;
			const request = { form, controllingValue };
			requests.current.set(field, request);
			const isLatest = () => requests.current.get(field) === request;
			fetchChoiceData({
				table,
				field,
				sysId,
				serializedChanges: JSON.stringify({
					[controllingField]: controllingValue,
				}),
				instance,
			}).then(
				(options) => {
					if (!isLatest()) return;
					setRefreshed((prev) => ({
						...prev,
						[field]: { ...request, options },
					}));
					clearIfNotIn(field, options);
				},
				() => {
					if (!isLatest()) return;
					setRefreshed((prev) => ({
						...prev,
						[field]: { ...request, options: null },
					}));
					clearIfNotIn(field, []);
				},
			);
		}
	}, [form, changed, table, sysId, instance]);

	return useMemo(() => {
		if (!form || changed.length === 0) return { form, pending: [] };
		const properties = { ...form.schema.properties };
		const uiFields = { ...form.ui.fields };
		const pending: PendingChoices[] = [];
		for (const { field, controllingField, controllingValue } of changed) {
			const entry = refreshed[field];
			const current = entry?.form === form ? entry : undefined;
			if (current?.options) {
				properties[field] = withOptions(
					properties[field] as JSONSchema7,
					current.options,
				);
			}
			const isReady =
				current?.controllingValue === controllingValue &&
				current.options !== null;
			if (isReady) continue;
			uiFields[field] = { ...uiFields[field], "ui:disabled": true };
			pending.push({
				field,
				controllingField,
				status:
					current?.controllingValue === controllingValue ? "failed" : "loading",
			});
		}
		return {
			form: {
				...form,
				schema: { ...form.schema, properties },
				ui: { ...form.ui, fields: uiFields },
			},
			pending,
		};
	}, [form, changed, refreshed]);
}
