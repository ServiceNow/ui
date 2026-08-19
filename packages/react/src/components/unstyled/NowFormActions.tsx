/**
 * <NowFormActions> — the form's action bar, rendered anywhere.
 *
 * Renders the Save / platform / Delete / Cancel buttons for the nearest bound
 * form. <NowForm> renders this internally as its footer; you can also
 * render it yourself — inside the form's `children`, or outside the form
 * entirely (e.g. an app header) as long as it's under the same
 * <NowFormActionsProvider>. Every instance shares one run state, so pressing a
 * button in one bar disables the others and shows the same errors.
 *
 *     <NowFormActionsProvider>
 *       <header className="toolbar"><NowFormActions /></header>
 *       <NowForm table="incident" hideActions />
 *     </NowFormActionsProvider>
 *
 * Renders nothing when no form is bound or the form has no visible actions.
 */

import { cx } from "../../lib/cx";
import { Button } from "./Button";
import { useFormActions } from "./FormActionsContext";

export {
	type FormActionsValue,
	NowFormActionsProvider,
	useFormActions,
} from "./FormActionsContext";

export type NowFormActionsProps = {
	/** Extra class on the action bar container. */
	className?: string;
};

export function NowFormActions({ className }: NowFormActionsProps) {
	const state = useFormActions();
	if (!state || state.actions.length === 0) return null;

	const {
		actions,
		runAction,
		actionCtx,
		submitting,
		busyAction,
		busy,
		submitError,
		submitDetail,
		actionError,
		formId,
	} = state;

	return (
		<div className={cx("ds-form__actions", className)}>
			{actions.map((action) =>
				action.submit ? (
					// `form={formId}` associates the submit with the form even when
					// this bar is rendered outside the <form> element (e.g. a header).
					<Button
						key={action.name}
						type="submit"
						form={formId}
						variant={action.variant ?? "primary"}
						disabled={busy || action.disabled?.(actionCtx)}
					>
						{submitting ? "Saving…" : action.label}
					</Button>
				) : (
					<Button
						key={action.name}
						type="button"
						variant={action.variant ?? "secondary"}
						title={action.title}
						disabled={busy || action.disabled?.(actionCtx)}
						onClick={() => runAction(action)}
					>
						{busyAction === action.name ? "Working…" : action.label}
					</Button>
				),
			)}
			{(submitError || actionError) && (
				<span className="ds-form__submit-error" role="alert">
					{submitError?.message ?? actionError}
					{/* The server's own text — only present when the form opted in via
					    `showServerDetail`, since it names the business rule. */}
					{submitDetail && (
						<span className="ds-form__submit-detail">{submitDetail}</span>
					)}
				</span>
			)}
		</div>
	);
}
