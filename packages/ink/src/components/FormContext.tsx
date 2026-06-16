/**
 * Read-only context exposing the form's current state to descendants.
 * Mirrors the React adapter's FormContext. Reference widgets read `table` /
 * `sysId` from here to run server-side lookups in table mode.
 */

import type { UISchema } from "@servicenow/now-schema-ui-core";
import type { JSONSchema7 } from "json-schema";
import { createContext, useContext } from "react";

export type FormContextValue = {
	schema: JSONSchema7;
	ui: UISchema;
	data: Record<string, unknown>;
	displayValues: Record<string, string>;
	setValue: (name: string, value: unknown) => void;
	/** Glide table + record sys_id, present in table mode only. */
	table?: string;
	sysId?: string;
};

export const FormContext = createContext<FormContextValue | null>(null);

export function useFormContext(): FormContextValue {
	const ctx = useContext(FormContext);
	if (!ctx) {
		throw new Error(
			"[now-schema-ui] useFormContext must be used inside <NowSchemaForm>.",
		);
	}
	return ctx;
}
