/**
 * Form action model.
 *
 * A `<NowSchemaForm>` renders a footer of actions — Save/Update, Delete,
 * Cancel by default. The defaults are mode-aware (Delete only shows when
 * editing an existing record) and route through the form's existing submit
 * pipeline for save. Consumers can override the whole set via the `actions`
 * prop for bespoke footers.
 *
 * The shape mirrors the platform's UI Action concept (label + style + a
 * handler, gated by record state) but is plain declarative React: each action
 * is an object, the form runs its `onClick`, and visibility/disabled are
 * predicates over the live form context.
 */

import type { ButtonVariant } from "./Button";

/** Whether the form is creating a new record or editing an existing one. */
export type FormMode = "create" | "edit";

/** Live form state handed to every action predicate and handler. */
export type FormActionContext = {
	/** Current form values. */
	data: Record<string, unknown>;
	/** `"create"` for a new record, `"edit"` for an existing one. */
	mode: FormMode;
	/** Glide table, in table mode only. */
	table?: string;
	/** Record sys_id, in table mode only. */
	sysId?: string;
	/** Re-fetch the record (table mode). No-op in schema mode. */
	reload: () => Promise<void>;
};

/**
 * Rich confirmation for an action (see {@link FormAction.confirm}). Rendered in
 * the form's `<AlertDialog>`.
 */
export type FormActionConfirm = {
	/** Dialog heading. Defaults to `"Are you sure?"`. */
	title?: string;
	/** Body text explaining the consequence. */
	description?: string;
	/** Confirm button label. Defaults to the action's `label`, else `"Confirm"`. */
	confirmLabel?: string;
	/** Cancel button label. Defaults to `"Cancel"`. */
	cancelLabel?: string;
	/** Confirm button variant. Defaults to the action's `variant`. */
	confirmVariant?: ButtonVariant;
};

/**
 * One footer action.
 *
 * - `submit: true` marks the form's primary submit action. It renders as a
 *   `type="submit"` button and runs the form's submit pipeline (`onSubmit`
 *   then the auto-wired default save); its `onClick` is ignored. At most one
 *   action should set this.
 * - Every other action is a `type="button"` whose `onClick` the form awaits,
 *   tracking a per-action busy state and surfacing thrown errors.
 */
export type FormAction = {
	/** Stable identifier, e.g. `"save"`, `"delete"`, `"cancel"`. */
	name: string;
	/** Button label. */
	label: string;
	/** Tooltip text (the button's `title` attribute). */
	title?: string;
	/** Button variant. Defaults to `"secondary"` (or none for the submit action). */
	variant?: ButtonVariant;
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

/** Inputs for {@link buildDefaultActions}. */
export type DefaultActionOptions = {
	/** Whether a save is wired (consumer `onSubmit` or auto-wired default save). */
	hasSubmit: boolean;
	/** Resolved delete handler, when a delete is wired. */
	onDelete?: (ctx: FormActionContext) => void | Promise<void>;
	/** Cancel handler, when one is provided. */
	onCancel?: () => void;
	/**
	 * Extra actions (e.g. server-fetched platform UI Actions like Resolve) to
	 * weave in between Save and Delete.
	 */
	extraActions?: FormAction[];
	submitLabel: string;
	deleteLabel: string;
	cancelLabel: string;
};

/**
 * Build the default action set for the current form. Returns, in order:
 *
 *   - Save  — primary submit action, only when a save is wired.
 *   - …extraActions — server-fetched platform actions (Resolve, etc.).
 *   - Delete — destructive, only when a delete is wired and the record exists
 *     (hidden in create mode), confirmed before running.
 *   - Cancel — secondary, only when an `onCancel` handler is provided.
 *
 * The form filters out any action whose `hidden` predicate returns true before
 * rendering, so an empty result means no footer.
 */
export function buildDefaultActions(opts: DefaultActionOptions): FormAction[] {
	const actions: FormAction[] = [];

	if (opts.hasSubmit) {
		actions.push({
			name: "save",
			label: opts.submitLabel,
			variant: "primary",
			submit: true,
		});
	}

	if (opts.extraActions?.length) {
		actions.push(...opts.extraActions);
	}

	if (opts.onDelete) {
		const onDelete = opts.onDelete;
		actions.push({
			name: "delete",
			label: opts.deleteLabel,
			variant: "danger",
			confirm: {
				title: "Delete this record?",
				description: "This can't be undone.",
				confirmLabel: opts.deleteLabel,
				confirmVariant: "danger",
			},
			// A record that doesn't exist yet can't be deleted.
			hidden: (ctx) => ctx.mode === "create",
			onClick: onDelete,
		});
	}

	if (opts.onCancel) {
		const onCancel = opts.onCancel;
		actions.push({
			name: "cancel",
			label: opts.cancelLabel,
			variant: "secondary",
			onClick: () => onCancel(),
		});
	}

	return actions;
}
