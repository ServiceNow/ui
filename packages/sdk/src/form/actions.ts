/**
 * Form action model.
 *
 * A `<NowForm>` renders a footer of actions — Save/Update, Delete, Cancel by
 * default, configured together via the `actions` prop
 * (`{ submit, delete, cancel, custom, onSuccess, onError, hideActions }`).
 * The three built-ins are mode-aware (Delete auto-hides in create mode; Save
 * and Delete both hide in readonly mode) and route through the form's
 * existing submit/delete pipeline; `custom` adds actions alongside them
 * without replacing anything.
 *
 * The shape mirrors the platform's UI Action concept (label + style + a
 * handler, gated by record state) but is plain declarative data: each action
 * is an object, the form runs its `onClick`, and visibility/disabled are
 * predicates over the live form context.
 */

import type { FormActionRecord } from "../glide/api";
import type { MessageLevel } from "./messages";

/**
 * Visual emphasis of an action. One `primary` per view; `negative` for
 * destructive actions; `bare` for chrome that shouldn't compete with content.
 * Adapters map it onto their own button styles.
 *
 * @category Form Model
 */
export type ActionVariant =
	| "primary"
	| "secondary"
	| "tertiary"
	| "negative"
	| "bare";

/**
 * One footer action — the shape of each entry in `actions.custom`
 * (`NowFormActionsConfig.custom` in the React adapter).
 *
 * - `submit: true` marks the form's primary submit action. It renders as a
 *   `type="submit"` button and runs the form's submit pipeline
 *   (`actions.submit.onSubmit` then the auto-wired default save); its
 *   `onClick` is ignored. At most one action should set this — the built-in
 *   Save already does, so a `custom` entry never needs to.
 * - Every other action is a `type="button"` whose `onClick` the form awaits,
 *   tracking a per-action busy state and surfacing thrown errors.
 *
 * @category Form Model
 */
export type FormAction = {
	/** Stable identifier, e.g. `"save"`, `"delete"`, `"cancel"`. */
	name: string;
	/** Button label. */
	label: string;
	/** Tooltip text (the button's `title` attribute). Not rendered on the submit action. */
	title?: string;
	/** Button variant. Defaults to `"secondary"`, or `"primary"` for the submit action. */
	variant?: ActionVariant;
	/** Marks this as the form's submit action (see type docs). */
	submit?: boolean;
	/**
	 * Require confirmation before the handler runs. The form shows an
	 * `<AlertDialog>` (not `window.confirm`); the handler runs only if the user
	 * confirms. A plain string is used as the dialog body; pass a
	 * {@link FormActionConfirm} for a title + custom button labels. Used for
	 * destructive actions like Delete.
	 */
	confirm?: string | FormActionConfirm;
	/** Hide the action for the current form context. */
	hidden?: (ctx: FormActionContext) => boolean;
	/** Disable the action for the current form context. */
	disabled?: (ctx: FormActionContext) => boolean;
	/** Handler, awaited by the form. Ignored for the submit action. */
	onClick?: (ctx: FormActionContext) => void | Promise<void>;
};

/**
 * Rich confirmation for an action (see {@link FormAction.confirm}). Rendered in
 * the form's `<AlertDialog>`.
 *
 * @category Form Model
 */
export type FormActionConfirm = {
	/** Dialog heading, naming the action as a statement. Defaults to the action's `label`, else `"Confirm"`. */
	title?: string;
	/** Body text explaining the consequence. */
	description?: string;
	/** Confirm button label. Defaults to the action's `label`, else `"Confirm"`. */
	confirmLabel?: string;
	/** Cancel button label. Defaults to `"Cancel"`. */
	cancelLabel?: string;
	/** Confirm button variant. Defaults to `"primary"`: the confirm is the dialog's forward action. */
	confirmVariant?: ActionVariant;
};

/**
 * Live form state handed to every action predicate and handler — what a
 * `custom` action's `onClick`/`hidden`/`disabled` receive.
 *
 * @category Form Model
 */
export type FormActionContext = {
	/** Current form values. */
	data: Record<string, unknown>;
	/** See {@link FormMode}. */
	mode: FormMode;
	/** Glide table, in table mode only. */
	table?: string;
	/** Record sys_id, in table mode only. */
	sysId?: string;
	/** Re-fetch the record (table mode). No-op in schema mode. */
	reload: () => Promise<void>;
	/**
	 * Show one or more messages in the form's own message UI — the same
	 * placement/dismissal behavior as validation/save/delete messages
	 * (default placement: the action bar). Use this to report your action's
	 * own outcome (a confirmation, a warning, a custom error) instead of
	 * building separate UI for it.
	 *
	 * Any custom action, platform action or Cancel clears these messages. Any
	 * submit replaces them. If you report your own error here, don't also
	 * rethrow, or the automatic banner shows too.
	 */
	addMessages: (messages: FormActionMessage[]) => void;
};

/**
 * One message passed to {@link FormActionContext.addMessages}.
 *
 * @category Form Model
 */
export type FormActionMessage = {
	/** @default "neutral" */
	level?: MessageLevel;
	text: string;
	/** The server's raw diagnostic, shown per `messageOptions.action.showDetail`. */
	detail?: string;
};

/**
 * The form's mode. `"create"`/`"edit"` render editable fields, `"readonly"`
 * read-only ones, and `"display"` label/value text with no actions.
 *
 * @category Form Model
 */
export type FormMode = "create" | "edit" | "readonly" | "display";

/**
 * Inputs for {@link buildDefaultActions}. Adapters build these from their own
 * form props (`<NowForm actions>` in React).
 *
 * @internal
 *
 * @category Form Model
 */
export type DefaultActionOptions = {
	/** Whether a save is wired (consumer `actions.submit.onSubmit` or auto-wired default save). */
	hasSubmit: boolean;
	submitLabel: string;
	submitVariant?: ActionVariant;
	/** Explicit override — see `NowFormSubmitAction.hideAction`. `undefined` keeps the default (shown whenever a save is wired). */
	hideSubmit?: boolean;
	/** Resolved delete handler, when a delete is wired. */
	onDelete?: (ctx: FormActionContext) => void | Promise<void>;
	deleteLabel: string;
	deleteVariant?: ActionVariant;
	/**
	 * Explicit override — see `NowFormDeleteAction.hideAction`. `undefined`
	 * keeps the default (shown when wired, auto-hidden in create mode);
	 * `false` forces it to show even in create mode; `true` always suppresses
	 * it.
	 */
	hideDelete?: boolean;
	/** Cancel handler, when one is provided. */
	onCancel?: () => void;
	cancelLabel: string;
	cancelVariant?: ActionVariant;
	/** Explicit override — see `NowFormCancelAction.hideAction`. */
	hideCancel?: boolean;
	/**
	 * Extra actions (server-fetched platform UI Actions plus the consumer's
	 * own `actions.custom`, already merged by the caller) to place between
	 * Delete and Cancel.
	 */
	extraActions?: FormAction[];
};

/**
 * Build the default action set for the current form. Returns, in display order (forward action last):
 *
 *   - Delete — destructive, only when a delete is wired and the record exists
 *     (hidden in create mode), confirmed before running.
 *   - …extraActions — platform actions (Resolve, etc.) plus the consumer's
 *     own custom actions.
 *   - Cancel — secondary, only when an `onCancel` handler is provided.
 *   - Save  — primary submit action, only when a save is wired.
 *
 * Each built-in's `hideXxx` is an unconditional override when set — `true`
 * always excludes it, `false` always includes it (bypassing Delete's
 * create-mode auto-hide). `undefined` keeps the built-in's own default.
 *
 * The form filters out any action whose `hidden` predicate returns true before
 * rendering, so an empty result means no footer.
 *
 * @internal
 *
 * @category Form Model
 */
export function buildDefaultActions(opts: DefaultActionOptions): FormAction[] {
	const actions: FormAction[] = [];

	if (opts.onDelete && opts.hideDelete !== true) {
		const onDelete = opts.onDelete;
		const deleteVariant = opts.deleteVariant ?? "negative";
		actions.push({
			name: "delete",
			label: opts.deleteLabel,
			variant: deleteVariant,
			confirm: {
				title: "Delete this record",
				description:
					"This permanently deletes the record. This can't be undone.",
				confirmLabel: opts.deleteLabel,
			},
			// A record that doesn't exist yet can't be deleted — unless the
			// consumer explicitly forced this action to show anyway.
			hidden:
				opts.hideDelete === false ? undefined : (ctx) => ctx.mode === "create",
			onClick: onDelete,
		});
	}

	if (opts.extraActions?.length) {
		actions.push(...opts.extraActions);
	}

	if (opts.onCancel && opts.hideCancel !== true) {
		const onCancel = opts.onCancel;
		actions.push({
			name: "cancel",
			label: opts.cancelLabel,
			variant: opts.cancelVariant ?? "secondary",
			onClick: () => onCancel(),
		});
	}

	if (opts.hasSubmit && opts.hideSubmit !== true) {
		actions.push({
			name: "save",
			label: opts.submitLabel,
			variant: opts.submitVariant ?? "primary",
			submit: true,
		});
	}

	return actions;
}

/**
 * Platform save/update/insert/delete verbs — including the workspace `ws_`
 * variants (`sysverb_ws_save`, `sysverb_ws_delete`). A form owns these via
 * its built-in Save and Delete actions, so {@link toPlatformActions} drops
 * them to avoid duplicate buttons.
 *
 * @internal
 *
 * @category Form Model
 */
export const SAVE_DELETE_VERB = /^sysverb_(ws_)?(update|insert|save|delete)/;

/**
 * Map a platform UI Action's style hint ({@link FormActionRecord.formStyle},
 * server-shaped: `"primary" | "destructive" | null`) to an
 * {@link ActionVariant}.
 *
 * @category Form Model
 */
export function formActionStyleToVariant(
	style: FormActionRecord["formStyle"],
): ActionVariant {
	if (style === "primary") return "primary";
	if (style === "destructive") return "negative";
	return "secondary";
}

/**
 * Map the server-fetched platform UI Actions (Resolve, etc.) into the form's
 * action model, in platform order. Save/update/delete verbs are dropped —
 * the built-in Save/Delete own those — so this surfaces the table-specific
 * extras. `run` performs one (POST the edits to the UI-action endpoint, then
 * reload).
 *
 * @category Form Model
 */
export function toPlatformActions(
	buttons: readonly FormActionRecord[] | undefined,
	run: (action: FormActionRecord, ctx: FormActionContext) => Promise<void>,
): FormAction[] {
	if (!buttons?.length) return [];
	return buttons
		.filter((a) => !SAVE_DELETE_VERB.test(a.actionName))
		.sort((a, b) => a.order - b.order)
		.map((a) => ({
			name: `platform:${a.id || a.actionName}`,
			label: a.name,
			title: a.hint,
			variant: formActionStyleToVariant(a.formStyle),
			onClick: (ctx) => run(a, ctx),
		}));
}

/**
 * An action's `confirm`, normalized into what a confirmation dialog renders.
 *
 * @category Form Model
 */
export type ResolvedConfirm = {
	title: string;
	description?: string;
	confirmLabel: string;
	cancelLabel: string;
	confirmVariant: ActionVariant;
};

/**
 * Normalize an action's `confirm` (a plain message string or a
 * {@link FormActionConfirm}) into the fields the confirmation dialog renders,
 * falling back to the action's own label.
 *
 * @category Form Model
 */
export function resolveConfirm(action: FormAction): ResolvedConfirm {
	const confirm = action.confirm;
	const c: FormActionConfirm =
		typeof confirm === "string" ? { description: confirm } : (confirm ?? {});
	return {
		title: c.title ?? action.label ?? "Confirm",
		description: c.description,
		confirmLabel: c.confirmLabel ?? action.label ?? "Confirm",
		cancelLabel: c.cancelLabel ?? "Cancel",
		confirmVariant: c.confirmVariant ?? "primary",
	};
}
