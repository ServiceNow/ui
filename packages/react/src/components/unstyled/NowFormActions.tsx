/**
 * <NowFormActions> — the form's action bar, rendered anywhere.
 *
 * Renders the Save / platform / Delete / Cancel buttons for the nearest bound
 * form. <NowForm> renders this internally as its footer; you can also
 * render it yourself outside the form (e.g. an app header) as long as it's
 * under the same <NowFormProvider>. (<NowForm> doesn't render children other
 * than <NowField> markers, so a bar placed in its `children` never shows.) Every instance shares one run state, so pressing a
 * button in one bar disables the others and shows the same errors.
 *
 *     <NowFormProvider>
 *       <header className="toolbar"><NowFormActions /></header>
 *       <NowForm table="incident" actions={{ hideActions: true }} />
 *     </NowFormProvider>
 *
 * Renders nothing when no form is bound or the form has no visible actions.
 */

import { cx } from "../../lib/cx";
import type { ButtonVariant } from "./Button";
import { Button } from "./Button";
import { useFormActions } from "./FormActionsContext";
import { FormMessages } from "./FormMessages";

export { type FormActionsValue, useFormActions } from "./FormActionsContext";

/** Per-action label/variant override. See {@link NowFormActionsProps.actionOverrides}. */
export type FormActionOverride = {
	/** Label at this render site. The busy label still replaces it while the action runs. */
	label?: string;
	/** Button variant at this render site. */
	variant?: ButtonVariant;
};

export type NowFormActionsProps = {
	/** Extra class on the action bar container. */
	className?: string;
	/**
	 * Override a specific action's rendered label and/or variant by its
	 * `name` (`"save"`, `"delete"`, `"cancel"`, a platform UI Action's
	 * `"platform:<sys_id>"`, or a custom action's own `name`) at this render
	 * site, without touching the form's own
	 * `actions.submit`/`actions.delete`/`actions.cancel` config. For example,
	 * a header bar can say "Publish" while the footer still says "Save" for
	 * the same action. A busy action's transient label ("Saving…"/"Working…")
	 * still wins while it's running.
	 *
	 * ```tsx
	 * <NowFormActions actionOverrides={{ save: { label: "Publish", variant: "primary" } }} />
	 * ```
	 */
	actionOverrides?: Record<string, FormActionOverride>;
};

export function NowFormActions({
	className,
	actionOverrides,
}: NowFormActionsProps) {
	const state = useFormActions();
	if (!state || state.actions.length === 0) return null;

	const {
		actions,
		runAction,
		actionCtx,
		submitting,
		busyAction,
		busy,
		formId,
	} = state;

	return (
		<div className={cx("ds-form__actions", className)}>
			{actions.map((action) => {
				const override = actionOverrides?.[action.name];
				return action.submit ? (
					// `form={formId}` associates the submit with the form even when
					// this bar is rendered outside the <form> element (e.g. a header).
					<Button
						key={action.name}
						data-action={action.name}
						type="submit"
						form={formId}
						variant={override?.variant ?? action.variant ?? "primary"}
						disabled={busy || action.disabled?.(actionCtx)}
					>
						{submitting ? "Saving…" : (override?.label ?? action.label)}
					</Button>
				) : (
					<Button
						key={action.name}
						data-action={action.name}
						type="button"
						variant={override?.variant ?? action.variant ?? "secondary"}
						title={action.title}
						disabled={busy || action.disabled?.(actionCtx)}
						onClick={() => runAction(action)}
					>
						{busyAction === action.name
							? "Working…"
							: (override?.label ?? action.label)}
					</Button>
				);
			})}
			{/* The bar offers the `actionbar` placement, which is where a save's or a UI
			    Action's outcome lands by default. Rendered here rather than in the
			    form so it travels with the bar into a header. */}
			<FormMessages offers="actionbar" className="ds-form__actions-messages" />
		</div>
	);
}
