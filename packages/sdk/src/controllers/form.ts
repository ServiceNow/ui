/**
 * A form's submit, delete and action pipelines as a framework-free
 * controller. The adapter owns the values and the rendering; this owns what
 * happens when the user saves, deletes or runs an action: validation, the
 * consumer's intercepts, the default Glide save/delete, `onSuccess` /
 * `onError`, inline field errors, and every message those produce.
 */

import type {
	FormAction,
	FormActionContext,
	FormActionMessage,
} from "../form/actions";
import type { FormMessagesService, MessageInput } from "../form/messages";
import { replacedFieldsMessage, type SaveOutcome } from "../form/save";
import { type GlideWriteError, toGlideWriteError } from "../glide/errors";
import { createStore, type Store } from "../store";
import {
	toFieldContext,
	type ValidationEngine,
	type ValidationFormMessage,
	type ValidationResult,
} from "../validation/engine";
import type { FieldSpec } from "../walk";

/**
 * Thrown by `validateField(name)` for a name not in the form. Distinct from
 * `Error` so the submit pipeline can tell a typo'd field name (programmer
 * error) apart from a real submit failure — it fails loud in dev instead of
 * showing a misleading banner to the end user.
 *
 * @category Controllers
 */
export class UnknownFieldError extends Error {}

/**
 * Passed to a form's `onSubmit` intercept.
 *
 * @category Controllers
 */
export type FormSubmitEvent = {
	/** Current form values at the moment the user clicked Save. */
	data: Record<string, unknown>;
	/**
	 * Skip the auto-wired default save (Glide save + reload in table
	 * mode). No-op in schema mode (BYO — no default).
	 */
	preventDefault: () => void;
	/**
	 * Run the validation engine on one field; returns its error messages.
	 * Throws {@link UnknownFieldError} for a name not in this form — a
	 * programmer error, not a submit failure.
	 */
	validateField: (name: string) => Promise<string[]>;
	/** Run the validation engine on the whole form. */
	validateForm: () => Promise<ValidationResult>;
	/**
	 * Merge field errors into the form's inline error UI — keys not present in
	 * `errors` are left untouched, so independent checks can each report their
	 * own field without clobbering one another.
	 */
	setFieldErrors: (errors: Record<string, string[]>) => void;
	/**
	 * Append summary messages to the form's error UI (does not replace
	 * existing messages from this or an earlier `setFormMessages` call).
	 */
	setFormMessages: (messages: ValidationFormMessage[]) => void;
};

/**
 * Passed to a form's `onDelete` intercept.
 *
 * @category Controllers
 */
export type FormDeleteEvent = {
	/** Current form values at the moment the user clicked Delete. */
	data: Record<string, unknown>;
	/** Skip the auto-wired default delete. No-op in schema mode. */
	preventDefault: () => void;
};

/**
 * Which pipeline finished.
 *
 * @category Controllers
 */
export type FormOperation = "submit" | "delete";

/**
 * Passed to a form's `onSuccess`.
 *
 * @category Controllers
 */
export type FormResultEvent = {
	/** `"submit"` or `"delete"`. */
	operation: FormOperation;
	/** Skip the form's own default follow-up messaging for this success. */
	preventDefault: () => void;
};

/**
 * Passed to a form's `onError`.
 *
 * @category Controllers
 */
export type FormErrorEvent = {
	/** `"submit"` or `"delete"`. */
	operation: FormOperation;
	/** The normalized failure. */
	error: GlideWriteError;
	/** Skip the form's own default negative banner for this failure. */
	preventDefault: () => void;
};

/**
 * Everything the {@link FormController} reads at the moment the user acts.
 * Replaced wholesale on every render with `setConfig`.
 *
 * @category Controllers
 */
export type FormControllerConfig = {
	/** The form's message service; the controller publishes into it. */
	messages: Pick<FormMessagesService, "set" | "add" | "remove">;
	/** The form's current values. */
	data: Record<string, unknown>;
	/**
	 * The fields as validation should see them: the same effective UI as
	 * rendering, so a field rendered read-only is never validated as editable.
	 */
	fields: FieldSpec[];
	/** The validation engine. */
	engine: ValidationEngine;
	/** The consumer's submit intercept, awaited before the default save. */
	onSubmit?: (event: FormSubmitEvent) => void | Promise<void>;
	/** The auto-wired save, run unless `onSubmit` prevented it. */
	defaultSave?: (
		data: Record<string, unknown>,
	) => Promise<SaveOutcome | undefined>;
	/** The consumer's delete intercept, awaited before the default delete. */
	onDelete?: (event: FormDeleteEvent) => void | Promise<void>;
	/** The auto-wired delete; resolves with what the rules that ran said. */
	defaultDelete?: () => Promise<ValidationFormMessage[]>;
	/** Fires after a submit or delete succeeds. */
	onSuccess?: (event: FormResultEvent) => void;
	/** Fires after a submit or delete fails. */
	onError?: (event: FormErrorEvent) => void;
	/** Called with the submitted values once a save succeeded (rebase dirty state). */
	onSaved?: (data: Record<string, unknown>) => void;
};

/**
 * The state of a {@link FormController}.
 *
 * @category Controllers
 */
export type FormControllerState = {
	/** Inline field errors from the last submit attempt, by field name. */
	fieldErrors: Record<string, string[]>;
	/** True while a submit runs. */
	submitting: boolean;
	/** The last submit's normalized failure. Cleared when a submit starts. */
	submitError: GlideWriteError | null;
	/** The `name` of the action running now, or `null`. */
	busyAction: string | null;
};

/**
 * A form's submit, delete and action pipelines.
 *
 * @category Controllers
 */
export type FormController = Store<FormControllerState> & {
	/** Replace the config. Notifies nobody — safe to call while rendering. */
	setConfig: (config: FormControllerConfig) => void;
	/** Whether the config wires a save (an `onSubmit` or a `defaultSave`). */
	hasSubmit: () => boolean;
	/** Whether the config wires a delete (an `onDelete` or a `defaultDelete`). */
	hasDelete: () => boolean;
	/**
	 * Call as each edit lands. Clears the field's own stale errors; once the
	 * last one is gone, also drops the validation summary and any consumer
	 * `setFormMessages` — not what a save, delete or UI action reported.
	 */
	noteEdit: (name: string) => void;
	/**
	 * Run the submit pipeline: validate, then `onSubmit`, then the default save
	 * unless prevented, then `onSuccess` / `onError`. Resolves when it's done;
	 * a failure is reported, not thrown (an {@link UnknownFieldError} is).
	 */
	submit: () => Promise<void>;
	/** Run the delete pipeline. Reports a failure rather than throwing. */
	deleteRecord: () => Promise<void>;
	/**
	 * Run one action's `onClick` with `ctx`, tracking `busyAction` and
	 * reporting a throw. Clears what the previous run of an action left first.
	 */
	executeAction: (action: FormAction, ctx: FormActionContext) => Promise<void>;
	/** Validate one field by name (throws {@link UnknownFieldError}). */
	validateField: (name: string) => Promise<string[]>;
	/** Merge field errors into the inline errors. */
	mergeFieldErrors: (errors: Record<string, string[]>) => void;
	/** Publish an action's own messages (`FormActionContext.addMessages`). */
	addActionMessages: (messages: FormActionMessage[]) => void;
};

function failureMessage(
	operation: "save" | "delete" | "ui-action",
	error: GlideWriteError,
): MessageInput {
	return {
		operation,
		level: "negative",
		text: error.message,
		...(error.detail ? { detail: error.detail } : {}),
	};
}

/** Run a consumer callback; a throw from it is a bug in it, not a failure. */
function notify<E extends { preventDefault: () => void }>(
	label: string,
	callback: ((event: E) => void) | undefined,
	event: Omit<E, "preventDefault">,
): boolean {
	let prevented = false;
	try {
		callback?.({
			...event,
			preventDefault: () => {
				prevented = true;
			},
		} as E);
	} catch (err) {
		console.error(`[ui] <NowForm ${label}> threw:`, err);
	}
	return prevented;
}

/**
 * Create a {@link FormController}.
 *
 * @category Controllers
 */
export function createFormController(
	initialConfig: FormControllerConfig,
): FormController {
	let config = initialConfig;
	const store = createStore<FormControllerState>({
		fieldErrors: {},
		submitting: false,
		submitError: null,
		busyAction: null,
	});
	const patch = (next: Partial<FormControllerState>) =>
		store.setState((s) => ({ ...s, ...next }));

	const mergeFieldErrors = (errors: Record<string, string[]>) =>
		store.setState((s) => ({
			...s,
			fieldErrors: { ...s.fieldErrors, ...errors },
		}));

	const addSessionMessages = (
		cfg: FormControllerConfig,
		rule: ValidationFormMessage[] | undefined,
	) => {
		if (!rule?.length) return;
		cfg.messages.add(
			"session",
			rule.map((m) => ({ level: m.level, text: m.message })),
		);
	};

	const validateField = async (name: string) => {
		const { fields, engine, data } = config;
		const field = fields.find((f) => f.name === name);
		if (!field) {
			throw new UnknownFieldError(
				`validateField: no field named "${name}" in this form`,
			);
		}
		return engine.validateField(toFieldContext(field, data));
	};

	return {
		getState: store.getState,
		subscribe: store.subscribe,
		setConfig(next) {
			config = next;
		},
		hasSubmit: () => !!config.onSubmit || !!config.defaultSave,
		hasDelete: () => !!config.onDelete || !!config.defaultDelete,
		noteEdit(name) {
			const { fieldErrors } = store.getState();
			const remaining = fieldErrors[name]
				? Object.fromEntries(
						Object.entries(fieldErrors).filter(([key]) => key !== name),
					)
				: fieldErrors;
			if (remaining !== fieldErrors) patch({ fieldErrors: remaining });
			if (Object.keys(remaining).length === 0)
				config.messages.remove(
					"action",
					(m) => m.operation === undefined || m.operation === "validate",
				);
		},
		validateField,
		mergeFieldErrors,
		addActionMessages(messages) {
			config.messages.add(
				"action",
				messages.map(
					(m): MessageInput => ({
						operation: "ui-action",
						level: m.level,
						text: m.text,
						...(m.detail ? { detail: m.detail } : {}),
					}),
				),
			);
		},

		async submit() {
			// The config as of the click: the whole pipeline sees one render's
			// values, the way a closure over them would.
			const cfg = config;
			if (!cfg.onSubmit && !cfg.defaultSave) return;
			// One submit at a time: a second Enter or click while a save is in
			// flight would otherwise write the record twice.
			if (store.getState().submitting) return;
			const { data, fields, engine, messages } = cfg;
			patch({ submitting: true, submitError: null });
			try {
				// Built-in validation first; block the submit (and default save)
				// if invalid. onSubmit only runs once this passes.
				const validation = await engine.validateForm(fields, data);
				patch({ fieldErrors: validation.fieldErrors });
				// A new attempt starts both batches over, which is also what brings
				// back anything the user dismissed from the last one.
				messages.set(
					"action",
					validation.formMessages.map(
						(m): MessageInput => ({
							operation: "validate",
							level: m.level,
							text: m.message,
						}),
					),
				);
				messages.set("session", []);
				if (!validation.valid) return;

				let defaultPrevented = false;
				if (cfg.onSubmit) {
					await cfg.onSubmit({
						data,
						preventDefault: () => {
							defaultPrevented = true;
						},
						validateField,
						validateForm: () => engine.validateForm(fields, data),
						setFieldErrors: mergeFieldErrors,
						setFormMessages: (added) =>
							messages.add(
								"action",
								added.map((m) => ({ level: m.level, text: m.message })),
							),
					});
				}
				let outcome: SaveOutcome | undefined;
				if (!defaultPrevented && cfg.defaultSave) {
					outcome = await cfg.defaultSave(data);
					// The row was saved but the server didn't keep everything — the
					// field errors are substantive state, merged whatever `onSuccess`
					// decides below.
					if (outcome && Object.keys(outcome.fieldErrors).length > 0)
						mergeFieldErrors(outcome.fieldErrors);
				}
				// A resolved save means what was just saved is the new baseline.
				cfg.onSaved?.(data);

				const successPrevented = notify<FormResultEvent>(
					"onSuccess",
					cfg.onSuccess,
					{ operation: "submit" },
				);
				// The write looks like a success on the wire, so this caution banner
				// (and what the rule said itself) is the only signal the user gets
				// that some input was discarded — unless `onSuccess` took that over.
				if (!successPrevented && outcome) {
					addSessionMessages(cfg, outcome.serverMessages);
					if (outcome.replacedFields.length > 0) {
						messages.add("action", [
							{
								operation: "save",
								level: "caution",
								text: replacedFieldsMessage(fields, outcome.replacedFields),
							},
						]);
					}
				}
			} catch (err) {
				// A typo'd validateField() name is a programmer error — rethrow so
				// it's loud in the console instead of hiding behind a banner.
				if (err instanceof UnknownFieldError) throw err;
				// Normalize so the banner shows the user-safe reason instead of the
				// transport layer's "Request failed with status code 403".
				const writeError = toGlideWriteError(err);
				patch({ submitError: writeError });
				const errorPrevented = notify<FormErrorEvent>("onError", cfg.onError, {
					operation: "submit",
					error: writeError,
				});
				if (!errorPrevented) {
					messages.add("action", [failureMessage("save", writeError)]);
					addSessionMessages(cfg, writeError.serverMessages);
				}
			} finally {
				patch({ submitting: false });
			}
		},

		async deleteRecord() {
			const cfg = config;
			const { data, messages } = cfg;
			try {
				let defaultPrevented = false;
				if (cfg.onDelete) {
					await cfg.onDelete({
						data,
						preventDefault: () => {
							defaultPrevented = true;
						},
					});
				}
				let ruleMessages: ValidationFormMessage[] = [];
				if (!defaultPrevented && cfg.defaultDelete) {
					// Cleared before the default delete runs: a consumer whose
					// `onSuccess` navigates away immediately should read these itself.
					messages.set("session", []);
					ruleMessages = await cfg.defaultDelete();
				}
				const successPrevented = notify<FormResultEvent>(
					"onSuccess",
					cfg.onSuccess,
					{ operation: "delete" },
				);
				if (!successPrevented) addSessionMessages(cfg, ruleMessages);
			} catch (err) {
				const writeError = toGlideWriteError(err);
				const errorPrevented = notify<FormErrorEvent>("onError", cfg.onError, {
					operation: "delete",
					error: writeError,
				});
				if (!errorPrevented) {
					messages.add("action", [failureMessage("delete", writeError)]);
					addSessionMessages(cfg, writeError.serverMessages);
				}
			}
		},

		async executeAction(action, ctx) {
			if (!action.onClick) return;
			const cfg = config;
			patch({ busyAction: action.name });
			// The previous run of this kind of action reported on a state that's
			// about to change. Delete reports under its own tag.
			const staleTag = action.name === "delete" ? "delete" : "ui-action";
			cfg.messages.remove("action", (m) => m.operation === staleTag);
			try {
				await action.onClick(ctx);
			} catch (err) {
				const writeError = toGlideWriteError(err);
				cfg.messages.add("action", [failureMessage("ui-action", writeError)]);
				addSessionMessages(cfg, writeError.serverMessages);
			} finally {
				patch({ busyAction: null });
			}
		},
	};
}
