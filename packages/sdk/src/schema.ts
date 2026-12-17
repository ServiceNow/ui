/**
 * Library-agnostic schema helpers. Pure functions over WidgetContext / schema —
 * no DOM, no React.
 *
 * Adapters (react/, future vue/, etc.) all use these to read label / hint /
 * placeholder / readOnly / disabled / option-list info consistently.
 */

import type { JSONSchema7 } from "json-schema";
import type { WidgetContext } from "./context";

/**
 * The `ui`/`schema` subset of {@link WidgetContext} that the readOnly /
 * disabled / display-mode checks below actually read. Widened from
 * `WidgetContext` so non-widget callers (e.g. `FieldSpec` from `walk.ts`,
 * which has no `value`/`setValue`) can reuse these checks directly instead
 * of re-deriving them.
 *
 * @category Schema Helpers
 */
export type FieldLike = Pick<WidgetContext, "ui" | "schema">;

/**
 * The field's label: `ui:title`, falling back to the schema's `title`, then
 * the field name.
 *
 * @category Schema Helpers
 */
export function labelOf(ctx: WidgetContext): string {
	return (
		(ctx.ui?.["ui:title"] as string | undefined) ?? ctx.schema.title ?? ctx.name
	);
}

/**
 * The field's supporting hint text: `ui:description`, falling back to the
 * schema's `description`. `undefined` when neither is set.
 *
 * @category Schema Helpers
 */
export function hintOf(ctx: WidgetContext): string | undefined {
	return (
		(ctx.ui?.["ui:description"] as string | undefined) ??
		(ctx.schema.description as string | undefined)
	);
}

/**
 * The field's placeholder text (`ui:placeholder`), when set.
 *
 * @category Schema Helpers
 */
export function placeholderOf(ctx: WidgetContext): string | undefined {
	return ctx.ui?.["ui:placeholder"] as string | undefined;
}

/**
 * True when the field is read-only: `ui:readonly`, or the schema's own
 * `readOnly`.
 *
 * @category Schema Helpers
 */
export function isReadOnly(ctx: FieldLike): boolean {
	return !!ctx.ui?.["ui:readonly"] || !!(ctx.schema as any).readOnly;
}

/**
 * True when the field is disabled (`ui:disabled`).
 *
 * @category Schema Helpers
 */
export function isDisabled(ctx: FieldLike): boolean {
	return !!ctx.ui?.["ui:disabled"];
}

/**
 * True when the field accepts user edits — i.e. neither read-only nor disabled.
 * The single source of truth for "can the user change this?"; every adapter
 * (react/, ink/, …) routes focus/interaction through this rather than
 * re-deriving `!isReadOnly && !isDisabled` per widget.
 *
 * @category Schema Helpers
 */
export function isEditable(ctx: WidgetContext): boolean {
	return !isReadOnly(ctx) && !isDisabled(ctx);
}

/**
 * True when the field has validation errors from the last submit attempt.
 * The single source of truth for the invalid/`aria-invalid` state; every
 * widget routes its control's `invalid` prop through this rather than
 * re-deriving `!!ctx.errors?.length` itself.
 *
 * @category Schema Helpers
 */
export function isInvalid(ctx: WidgetContext): boolean {
	return !!ctx.errors?.length;
}

/**
 * True when the field should render as plain label/value text instead of an
 * interactive (or read-only) control. Driven by `ui:displaymode === "display"`.
 *
 * @category Schema Helpers
 */
export function isDisplayMode(ctx: FieldLike): boolean {
	return ctx.ui?.["ui:displaymode"] === "display";
}

/**
 * The human-facing string for a field's current value, for read-only / display
 * rendering. Prefers a server-supplied `displayValue` (reference labels, choice
 * captions), then formats common primitives. Returns "" for empty values so the
 * caller can decide how to render a blank (e.g. an em dash).
 *
 * @category Schema Helpers
 */
export function displayStringOf(ctx: WidgetContext): string {
	if (ctx.displayValue) return ctx.displayValue;
	const v = ctx.value;
	if (v == null || v === "") return "";
	if (typeof v === "boolean" || v === "true" || v === "false")
		return v === true || v === "true" ? "Yes" : "No";
	if (Array.isArray(v)) return v.map(String).join(", ");
	return String(v);
}

/**
 * The text a text input shows: the server's `displayValue` when the schema
 * marks the field read-only, such as a `glide_list` showing names instead of
 * sys_ids, otherwise the value. A `ui:readonly` field, such as every field
 * while a save runs, keeps showing its value.
 *
 * @category Schema Helpers
 */
export function inputTextOf(ctx: WidgetContext): string {
	if ((ctx.schema as JSONSchema7).readOnly && ctx.displayValue)
		return ctx.displayValue;
	return ctx.value == null ? "" : String(ctx.value);
}

/** @category Schema Helpers */
export type Option = { value: string; label: string };

/**
 * Resolve a select/radio option list from either `oneOf: [{const, title}]`
 * or `enum + enumNames`. Returns [] for non-enum schemas.
 *
 * @category Schema Helpers
 */
export function optionsOf(schema: JSONSchema7): Option[] {
	if (Array.isArray(schema.oneOf)) {
		return schema.oneOf
			.filter(
				(entry): entry is JSONSchema7 =>
					typeof entry === "object" && entry !== null,
			)
			.map((entry) => ({
				value: String((entry as any).const ?? ""),
				label: String(entry.title ?? (entry as any).const ?? ""),
			}));
	}
	if (Array.isArray(schema.enum)) {
		const names = (schema as any).enumNames as string[] | undefined;
		return schema.enum.map((value, i) => ({
			value: String(value),
			label: String(names?.[i] ?? value),
		}));
	}
	return [];
}

/**
 * Copy of `schema` with its option list replaced by `options` (as `oneOf`).
 * Clears `enum`/`enumNames` so the new `oneOf` wins deterministically.
 *
 * @category Schema Helpers
 */
export function withOptions(
	schema: JSONSchema7,
	options: Option[],
): JSONSchema7 {
	const {
		enum: _enum,
		enumNames: _enumNames,
		...rest
	} = schema as JSONSchema7 & {
		enumNames?: string[];
	};
	return {
		...rest,
		oneOf: options.map((o) => ({ const: o.value, title: o.label })),
	};
}

/**
 * True when the schema is a choice field (`oneOf` or `enum`), also when its
 * list is empty — see {@link optionsOf}.
 *
 * @category Schema Helpers
 */
export function hasOptions(schema: JSONSchema7): boolean {
	return Array.isArray(schema?.enum) || Array.isArray(schema?.oneOf);
}
