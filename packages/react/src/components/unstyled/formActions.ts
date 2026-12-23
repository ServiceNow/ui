/**
 * Form action model.
 *
 * A `<NowForm>` renders a footer of actions — Save/Update, Delete, Cancel by
 * default, configured together through the `actions` prop
 * (`{ submit, delete, cancel, custom, onSuccess, onError, hideActions }`).
 * The three built-ins are mode-aware (Delete auto-hides in create mode; Save
 * and Delete both hide in readonly mode) and route through the form's
 * existing submit/delete pipeline; `custom` adds actions alongside them
 * without replacing anything.
 *
 * The shape mirrors the platform's UI Action concept (label + style + a
 * handler, gated by record state) but is plain declarative React: each action
 * is an object, the form runs its `onClick`, and visibility/disabled are
 * predicates over the live form context.
 */

import type { MessageLevel } from "../../hooks/useFormMessages";
import type { ButtonVariant } from "./Button";

/**
 * One footer action — the shape of each entry in `actions.custom`
 * (`NowFormActionsConfig.custom`, in `./NowForm`).
 *
 * - `submit: true` marks the form's primary submit action. It renders as a
 *   `type="submit"` button and runs the form's submit pipeline
 *   (`actions.submit.onSubmit` then the auto-wired default save); its
 *   `onClick` is ignored. At most one action should set this — the built-in
 *   Save already does, so a `custom` entry never needs to.
 * - Every other action is a `type="button"` whose `onClick` the form awaits,
 *   tracking a per-action busy state and surfacing thrown errors.
 */
export type FormAction = {
	/** Stable identifier, for example `"save"`, `"delete"`, `"cancel"`. */
	name: string;
	/** Button label. */
	label: string;
	/** Tooltip text (the button's `title` attribute). Not rendered on the submit action. */
	title?: string;
	/** Button variant. Defaults to `"secondary"`, or `"primary"` for the submit action. */
	variant?: ButtonVariant;
	/** Marks this as the form's submit action (see type docs). */
	submit?: boolean;
	/**
	 * Asks for confirmation before the handler runs. The form shows an
	 * `<AlertDialog>` (not `window.confirm`), and the handler runs only if the
	 * user confirms. A plain string becomes the dialog body. To set a title and
	 * button labels, pass a {@link FormActionConfirm}. Use it for destructive
	 * actions like Delete.
	 */
	confirm?: string | FormActionConfirm;
	/** Returns `true` to hide the action for the current form context. */
	hidden?: (ctx: FormActionContext) => boolean;
	/** Returns `true` to disable the action for the current form context. */
	disabled?: (ctx: FormActionContext) => boolean;
	/** Handler, awaited by the form. Ignored for the submit action. */
	onClick?: (ctx: FormActionContext) => void | Promise<void>;
};

/**
 * Rich confirmation for an action (see {@link FormAction.confirm}). Rendered in
 * the form's `<AlertDialog>`.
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
	confirmVariant?: ButtonVariant;
};

/**
 * Live form state handed to every action predicate and handler — what a
 * `custom` action's `onClick`/`hidden`/`disabled` receive.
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
	/** Re-fetches the record in table mode. Does nothing in schema mode. */
	reload: () => Promise<void>;
	/**
	 * Shows one or more messages in the form's own message UI, with the same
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

/** One message passed to {@link FormActionContext.addMessages}. */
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
 */
export type FormMode = "create" | "edit" | "readonly" | "display";

/**
 * Inputs for {@link buildDefaultActions} — internal to this package (not
 * exported from `@servicenow/ui-react`). Configure the defaults
 * through `<NowForm actions>` instead.
 *
 * @internal
 */
export type DefaultActionOptions = {
	/** Whether a save is wired (consumer `actions.submit.onSubmit` or auto-wired default save). */
	hasSubmit: boolean;
	submitLabel: string;
	submitVariant?: ButtonVariant;
	/** Explicit override — see `NowFormSubmitAction.hideAction`. `undefined` keeps the default (shown whenever a save is wired). */
	hideSubmit?: boolean;
	/** Resolved delete handler, when a delete is wired. */
	onDelete?: (ctx: FormActionContext) => void | Promise<void>;
	deleteLabel: string;
	deleteVariant?: ButtonVariant;
	/**
	 * Explicit override — see `NowFormDeleteAction.hideAction`. `undefined`
	 * keeps the default (shown when wired, auto-hidden in create mode);
	 * `false` shows it in create mode too; `true` always hides it.
	 */
	hideDelete?: boolean;
	/** Cancel handler, when one is provided. */
	onCancel?: () => void;
	cancelLabel: string;
	cancelVariant?: ButtonVariant;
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
 * Builds the default action set for the current form — `<NowForm>`'s own
 * implementation detail, not exported from `@servicenow/ui-react`.
 * Returns, in display order (forward action last):
 *
 *   - Delete — destructive, only when a delete is wired and the record exists
 *     (hidden in create mode), confirmed before running.
 *   - …extraActions — platform actions (Resolve, etc.) plus the consumer's
 *     own custom actions.
 *   - Cancel — secondary, only when an `onCancel` handler is provided.
 *   - Save  — primary submit action, only when a save is wired.
 *
 * Each built-in's `hideXxx` overrides its default when set: `true` always
 * excludes it, and `false` also bypasses Delete's create-mode auto-hide. A
 * built-in still needs its handler wired to show. `undefined` keeps the
 * built-in's own default.
 *
 * The form filters out any action whose `hidden` predicate returns true before
 * rendering, so an empty result means no footer.
 *
 * @internal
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
