/**
 * Read-only context exposing the form's current state to descendants. v1
 * doesn't expose this publicly (NowForm + NowField are the API);
 * it exists to keep the internal wiring tidy.
 */

import type { UISchema } from "@servicenow/core-components";
import type { JSONSchema7 } from "json-schema";
import { createContext, useContext } from "react";
import type { FormMode } from "./formActions";

export type FormContextValue = {
	schema: JSONSchema7;
	ui: UISchema;
	data: Record<string, unknown>;
	displayValues: Record<string, string>;
	setValue: (name: string, value: unknown) => void;
	/**
	 * Glide table + record sys_id, present in table mode only. Reference
	 * fields use these (plus the field name) to run server-side lookups.
	 */
	table?: string;
	sysId?: string;
	/** See {@link FormMode}. */
	mode?: FormMode;
};

export const FormContext = createContext<FormContextValue | null>(null);

export function useFormContext(): FormContextValue {
	const ctx = useContext(FormContext);
	if (!ctx) {
		throw new Error(
			"[ui-components] useFormContext must be used inside <NowForm>.",
		);
	}
	return ctx;
}
