/**
 * Field resolution shared by every adapter's form: which fields render, and
 * with which UI options and widget. Framework-free — the adapter supplies its
 * own `<NowField>`-style overrides as plain {@link FieldOverrides} data.
 */

import type { JSONSchema7 } from "json-schema";
import type { UIOptions } from "../context";
import type { FieldSpec, UISchema } from "../walk";

/**
 * The typed per-field overrides an adapter's `<NowField>` carries. Each maps
 * onto one UI Schema key (see {@link mergeFieldUi}).
 *
 * @category Form Model
 */
export type FieldOverrides = {
	/** Force a specific widget (`ui:widget`). */
	widget?: string;
	/** Override the field label (`ui:title`). */
	label?: string;
	/** Help text (`ui:description`). */
	description?: string;
	/** Placeholder text (`ui:placeholder`). */
	placeholder?: string;
	/** Mark the field read-only (`ui:readonly`). */
	readOnly?: boolean;
	/** Disable the field (`ui:disabled`). */
	disabled?: boolean;
	/** Textarea row count (`ui:options.rows`). */
	rows?: number;
	/**
	 * Escape hatch for less-common UI Schema keys. Merged above the base UI
	 * options but below the typed overrides.
	 */
	uiOptions?: UIOptions;
};

/**
 * Merge the resolved UI options for one field.
 *
 * Lower → higher precedence:
 *   (a) `base` — the UI Schema's `ui.fields[name]`
 *   (b) `overrides.uiOptions`
 *   (c) the typed overrides (`widget` / `label` / `placeholder` / …)
 *
 * `ui:options` objects are merged key by key rather than replaced.
 *
 * @category Form Model
 */
export function mergeFieldUi(
	base: UIOptions | undefined,
	overrides: FieldOverrides | undefined,
): UIOptions | undefined {
	if (!overrides) return base;
	const { "ui:options": baseNestedOpts, ...baseRest } = base ?? {};
	const { "ui:options": overrideNestedOpts, ...overrideRest } =
		overrides.uiOptions ?? {};
	const merged: UIOptions = { ...baseRest, ...overrideRest };
	if (baseNestedOpts || overrideNestedOpts) {
		merged["ui:options"] = {
			...(baseNestedOpts ?? {}),
			...(overrideNestedOpts ?? {}),
		};
	}
	if (overrides.widget !== undefined) merged["ui:widget"] = overrides.widget;
	if (overrides.label !== undefined) merged["ui:title"] = overrides.label;
	if (overrides.description !== undefined)
		merged["ui:description"] = overrides.description;
	if (overrides.placeholder !== undefined)
		merged["ui:placeholder"] = overrides.placeholder;
	if (overrides.readOnly !== undefined)
		merged["ui:readonly"] = overrides.readOnly;
	if (overrides.disabled !== undefined)
		merged["ui:disabled"] = overrides.disabled;
	if (overrides.rows !== undefined) {
		const opts =
			(merged["ui:options"] as Record<string, unknown> | undefined) ?? {};
		merged["ui:options"] = { ...opts, rows: overrides.rows };
	}
	return merged;
}

/**
 * Layer the form's mode-derived read-only / display state underneath a
 * field's own UI options: each sets a default only when the field hasn't
 * already specified `ui:readonly` / `ui:displaymode`, so per-field settings
 * (and overrides) always win.
 *
 * @category Form Model
 */
export function applyFormDefaults(
	ui: UIOptions | undefined,
	formReadOnly: boolean,
	formDisplayMode: "edit" | "display",
): UIOptions | undefined {
	if (!formReadOnly && formDisplayMode === "edit") return ui;
	const next: UIOptions = { ...(ui ?? {}) };
	if (formReadOnly && next["ui:readonly"] === undefined)
		next["ui:readonly"] = true;
	if (formDisplayMode === "display" && next["ui:displaymode"] === undefined)
		next["ui:displaymode"] = "display";
	return next;
}

/**
 * The label a user would recognize for a field, for messages that name
 * fields: `ui:title`, then the schema title, then the raw field name.
 *
 * @category Form Model
 */
export function fieldLabel(fields: readonly FieldSpec[], name: string): string {
	const field = fields.find((f) => f.name === name);
	if (!field) return name;
	return (
		(field.ui?.["ui:title"] as string | undefined) ??
		field.schema.title ??
		field.name
	);
}

/**
 * The {@link FieldSpec} for one property of an object schema, or `null` when
 * the schema has no property by that name.
 *
 * @category Form Model
 */
export function fieldSpecOf(
	schema: JSONSchema7,
	ui: UISchema | undefined,
	name: string,
): FieldSpec | null {
	const props = (schema.properties ?? {}) as Record<string, JSONSchema7>;
	const prop = Object.hasOwn(props, name) ? props[name] : undefined;
	if (!prop) return null;
	return {
		name,
		schema: prop,
		required: Array.isArray(schema.required)
			? schema.required.includes(name)
			: false,
		ui: ui?.fields?.[name],
	};
}

/**
 * The {@link FieldSpec}s for an explicit, ordered list of field names — a
 * "selective" form that renders only the fields it names. Names the schema
 * doesn't define are skipped, with a console warning.
 *
 * @category Form Model
 */
export function resolveFields(
	schema: JSONSchema7,
	ui: UISchema | undefined,
	names: readonly string[],
): FieldSpec[] {
	const fields: FieldSpec[] = [];
	for (const name of names) {
		const field = fieldSpecOf(schema, ui, name);
		if (field) fields.push(field);
		else
			console.warn(
				`[ui] <NowField name="${name}"> doesn't match any property on the JSON Schema. Skipping.`,
			);
	}
	return fields;
}

/**
 * Look a field's widget up in a consumer-supplied map: by its `ui:widget`
 * name when it has one, else by its schema `format`, then its `type`.
 * Own keys only, so a name like `toString` or `__proto__` doesn't pick up an
 * inherited `Object.prototype` member. `undefined` when nothing matches — the
 * adapter then falls back to its built-in widget for {@link widgetKindOf}.
 *
 * @category Form Model
 */
export function pickWidget<T>(
	map: Readonly<Record<string, T>> | undefined,
	schema: JSONSchema7,
	ui: UIOptions | undefined,
): T | undefined {
	if (!map) return undefined;
	const lookup = (key: unknown) =>
		typeof key === "string" && key && Object.hasOwn(map, key)
			? map[key]
			: undefined;
	const requested = ui?.["ui:widget"];
	if (requested) return lookup(requested);
	return lookup(schema.format) || lookup(schema.type);
}
