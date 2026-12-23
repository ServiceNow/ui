/**
 * ValidationEngine — the single place that owns form/field validation.
 *
 * An engine holds an ordered list of {@link FieldRule}s. A fresh engine seeds
 * the defaults (mandatory, JSON-Schema constraints, and data-type validators);
 * callers insert more via `use()`, such as per-field custom rules. The engine runs
 * them per field, honors rule precedence, and aggregates into a
 * {@link ValidationResult}.
 *
 * This is the swap point: replace the whole engine (implement
 * {@link ValidationEngine}) or just individual rules, without touching callers.
 */

import type { JSONSchema7 } from "json-schema";
import { INTERNAL_TYPE_KEYWORD } from "../glide/reference";
import type { FieldSpec } from "../walk";
import { DATA_TYPE_VALIDATORS } from "./dataTypeRules";
import { hasValue, isEditableField, validateFieldValue } from "./validate";

/**
 * Everything a rule needs to judge one field.
 *
 * @category Validation Engine
 */
export type FieldContext = {
	name: string;
	schema: JSONSchema7;
	value: unknown;
	/** All current form values, for cross-field checks. */
	data: Record<string, unknown>;
	required: boolean;
	/** Dictionary internal type (e.g. "ph_number"), when known. */
	internalType?: string;
	/** False for read-only / disabled / display fields — rules should skip. */
	editable: boolean;
};

/**
 * A rule's verdict for a field. `errors` add to the field's messages;
 * `replace: true` discards any errors from earlier rules for that field (used
 * by a custom field rule that fully owns validation).
 *
 * @category Validation Engine
 */
export type RuleOutcome = { errors?: string[]; replace?: boolean } | undefined;

/**
 * A single validation rule, run against every field.
 *
 * @category Validation Engine
 */
export type FieldRule = {
	name: string;
	validate(ctx: FieldContext): RuleOutcome | Promise<RuleOutcome>;
};

/** @category Validation Engine */
export type ValidationFormMessage = {
	message: string;
	level: "negative" | "neutral" | "caution";
};

/** @category Validation Engine */
export type ValidationResult = {
	valid: boolean;
	/** Field name → error messages. Only failing fields appear. */
	fieldErrors: Record<string, string[]>;
	/** Aggregate summary messages (mandatory rollup, error rollup). */
	formMessages: ValidationFormMessage[];
};

/** @category Validation Engine */
export interface ValidationEngine {
	/** Insert a rule (runs after existing ones). Returns `this` for chaining. */
	use(rule: FieldRule): this;
	/** Remove a rule by name. */
	remove(name: string): void;
	/** Validate one field; returns its error messages (empty when valid). */
	validateField(ctx: FieldContext): Promise<string[]>;
	/** Validate every field and aggregate into a {@link ValidationResult}. */
	validateForm(
		fields: FieldSpec[],
		data: Record<string, unknown>,
	): Promise<ValidationResult>;
}

/** Field label for summary messages (ui:title → schema.title → name). */
function labelFor(field: FieldSpec): string {
	return (
		(field.ui?.["ui:title"] as string | undefined) ??
		field.schema.title ??
		field.name
	);
}

/**
 * Build a {@link FieldContext} from a field spec and the current data.
 *
 * @internal A custom {@link FieldRule} already receives a built `FieldContext`
 * — this is for the engine's own per-field dispatch, not rule authors.
 */
export function toFieldContext(
	field: FieldSpec,
	data: Record<string, unknown>,
): FieldContext {
	return {
		name: field.name,
		schema: field.schema,
		value: data[field.name],
		data,
		required: field.required,
		internalType: (field.schema as Record<string, unknown>)[
			INTERNAL_TYPE_KEYWORD
		] as string | undefined,
		editable: isEditableField(field),
	};
}

/* ─── default rules ─── */

const mandatoryRule: FieldRule = {
	name: "mandatory",
	validate(ctx) {
		if (!ctx.editable) return;
		if (ctx.required && !hasValue(ctx.value))
			return { errors: ["This field is required"] };
	},
};

const jsonSchemaRule: FieldRule = {
	name: "json-schema",
	validate(ctx) {
		if (!ctx.editable || !hasValue(ctx.value)) return; // empty → mandatory's job
		const errors = validateFieldValue(
			{ name: ctx.name, schema: ctx.schema, required: ctx.required },
			ctx.value,
		);
		if (errors.length > 0) return { errors };
	},
};

/* ─── rule factories ─── */

/** Normalize a custom validator's return into a clean string[]. */
function toErrorArray(result: unknown): string[] {
	if (result == null) return [];
	if (Array.isArray(result)) return result.filter(Boolean) as string[];
	return typeof result === "string" && result ? [result] : [];
}

/**
 * Built-in data-type validation, keyed by dictionary internal type (see
 * {@link DATA_TYPE_VALIDATORS}). Seeded by default in every engine.
 *
 * @category Validation Engine
 */
export function dataTypeRule(): FieldRule {
	return {
		name: "data-type",
		validate(ctx) {
			if (!ctx.editable || !ctx.internalType || !hasValue(ctx.value)) return;
			const validator = DATA_TYPE_VALIDATORS[ctx.internalType];
			if (!validator) return;
			const message = validator(String(ctx.value ?? ""));
			if (message) return { errors: [message] };
		},
	};
}

/**
 * What a {@link FieldValidateFn} can return: an error message, several, or
 * nothing (valid).
 *
 * @category Validation Engine
 */
// biome-ignore lint/suspicious/noConfusingVoidType: a validator may return message(s) or nothing.
export type FieldValidateReturn = string | string[] | null | void;

/**
 * Callback for a per-field custom rule (see {@link customFieldRule}).
 *
 * @category Validation Engine
 */
export type FieldValidateFn = (input: {
	value: unknown;
	data: Record<string, unknown>;
	preventDefault: () => void;
}) => FieldValidateReturn | Promise<FieldValidateReturn>;

/**
 * A consumer's per-field validator (e.g. from `<NowField validate>`).
 * Calling `preventDefault()` marks the outcome authoritative — it discards the
 * built-in rules' errors for that field.
 *
 * @category Validation Engine
 */
export function customFieldRule(
	fieldName: string,
	fn: FieldValidateFn,
): FieldRule {
	return {
		name: `custom:${fieldName}`,
		async validate(ctx) {
			if (ctx.name !== fieldName || !ctx.editable) return;
			let prevented = false;
			const result = await fn({
				value: ctx.value,
				data: ctx.data,
				preventDefault: () => {
					prevented = true;
				},
			});
			const errors = toErrorArray(result);
			if (!prevented && errors.length === 0) return;
			return { errors, replace: prevented };
		},
	};
}

/* ─── engine ─── */

class Engine implements ValidationEngine {
	private rules: FieldRule[];

	constructor(rules: FieldRule[]) {
		this.rules = rules;
	}

	use(rule: FieldRule): this {
		this.rules.push(rule);
		return this;
	}

	remove(name: string): void {
		this.rules = this.rules.filter((r) => r.name !== name);
	}

	async validateField(ctx: FieldContext): Promise<string[]> {
		let errors: string[] = [];
		for (const rule of this.rules) {
			const outcome = await rule.validate(ctx);
			if (!outcome) continue;
			// `replace` (custom field rule owning the field) drops earlier errors.
			errors = outcome.replace
				? [...(outcome.errors ?? [])]
				: [...errors, ...(outcome.errors ?? [])];
		}
		return errors;
	}

	async validateForm(
		fields: FieldSpec[],
		data: Record<string, unknown>,
	): Promise<ValidationResult> {
		const fieldErrors: Record<string, string[]> = {};
		const mandatory: string[] = [];
		const errored: string[] = [];

		// Each field's checks are independent (and a custom rule may hit the
		// network), so run them concurrently — submit latency is the slowest
		// field's round-trip, not the sum of every field's. `Promise.all`
		// preserves `fields` order in the results, so the summary messages below
		// stay deterministic regardless of resolution order.
		const results = await Promise.all(
			fields.map(async (field) => ({
				field,
				errors: await this.validateField(toFieldContext(field, data)),
			})),
		);

		for (const { field, errors } of results) {
			if (errors.length === 0) continue;
			fieldErrors[field.name] = errors;
			// An editable, empty, required field is "not filled in"; everything else
			// is a content error. (Empty fields skip the constraint rule, so an
			// empty required field can only carry the mandatory message.)
			const empty =
				field.required && isEditableField(field) && !hasValue(data[field.name]);
			(empty ? mandatory : errored).push(labelFor(field));
		}

		const formMessages: ValidationFormMessage[] = [];
		if (mandatory.length > 0)
			formMessages.push({
				message: `The following mandatory fields are not filled in: ${mandatory.join(", ")}`,
				level: "negative",
			});
		if (errored.length > 0)
			formMessages.push({
				message: `The following fields contain errors: ${errored.join(", ")}`,
				level: "negative",
			});

		return {
			valid: Object.keys(fieldErrors).length === 0,
			fieldErrors,
			formMessages,
		};
	}
}

/**
 * Create an engine seeded with the default rules: mandatory, JSON-Schema
 * constraints, and built-in data-type validators.
 *
 * @category Validation Engine
 */
export function createValidationEngine(): ValidationEngine {
	return new Engine([mandatoryRule, jsonSchemaRule, dataTypeRule()]);
}

/**
 * One-shot convenience: validate a form with a default engine.
 *
 * @category Validation Engine
 */
export function validateForm(
	fields: FieldSpec[],
	data: Record<string, unknown>,
): Promise<ValidationResult> {
	return createValidationEngine().validateForm(fields, data);
}
