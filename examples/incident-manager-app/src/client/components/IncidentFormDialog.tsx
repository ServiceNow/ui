import { saveRecord } from "@servicenow/core-components";
import {
	Dialog,
	DialogContent,
	DialogTitle,
	NowField,
	NowForm,
	type NowFormSubmitEvent,
	useGlideForm,
} from "@servicenow/react-components";
import { createIncident } from "../services/incidentApi";

/**
 * Create / edit an incident in a modal, mirroring the original hand-rolled
 * form: the same four fields (short description, description, state, impact)
 * and the same create-vs-edit behavior — just rendered by <NowForm>.
 *
 * `useGlideForm(table, sysId)` loads the table's schema + UI (and, when a
 * sys_id is given, the record's current values). `selective` plus the
 * <NowField> children below restrict the form to those four fields, in
 * markup order.
 *
 * Save path: edit goes through the library's `saveRecord` (the same save
 * <NowForm> wires automatically in table mode); create has no library
 * equivalent, so it posts to the Table API (see services).
 *
 * Closing the dialog is deliberately gated on the save having actually taken
 * effect. Three outcomes, not two:
 *
 *   - **rejected** — `saveRecord` throws (a business rule aborted the write, or
 *     an ACL denied it). The throw propagates to <NowForm>, which shows the
 *     reason; `onSaved()` is never reached, so the dialog stays open with the
 *     user's edits intact.
 *   - **partial** — HTTP 200, but the server did not keep every value it was
 *     sent (a before rule recalculated or replaced some). This *looks* like
 *     success, so closing here would silently discard what the user typed.
 *     Instead the reasons are pushed onto the form and the dialog stays open.
 *     Try it: put `BR_MUTATE` at the start of an incident's short description.
 *   - **success** — close and refresh the list.
 */

type IncidentFormDialogProps = {
	/** sys_id to edit, or `null` to create a new incident. */
	sysId: string | null;
	/** Called after a successful save (close + refresh the list). */
	onSaved: () => void;
	/** Called when the dialog is dismissed without saving. */
	onClose: () => void;
};

export default function IncidentFormDialog({
	sysId,
	onSaved,
	onClose,
}: IncidentFormDialogProps) {
	const isEditing = sysId !== null;
	// ServiceNow loads a blank new-record form for the sentinel sys_id `-1`.
	const { form, error } = useGlideForm("incident", sysId ?? "-1");

	const handleSubmit = async ({
		data,
		preventDefault,
		setFieldErrors,
		setFormMessages,
	}: NowFormSubmitEvent) => {
		// We own persistence here (this dialog is in schema mode — there's no
		// default save to chain into), so explicit preventDefault is just
		// defensive; the form's defaultSave is undefined in schema mode anyway.
		// NowForm already ran built-in validation and blocked the submit
		// before onSubmit runs, so there's no need to re-check it here.
		preventDefault();

		if (!isEditing) {
			await createIncident(data);
			onSaved();
			return;
		}

		// Throws if a rule blocked the write, which leaves the dialog open.
		//
		// `baseline` is the record as loaded. We submit every field the form holds,
		// so without it a value the server derives — `priority`, recalculated from
		// impact + urgency — reads as input the user had discarded, which they never
		// typed. (`ignoreFields` isn't needed here: these four fields are all plain,
		// but a form covering `work_notes` or `comments` would have to pass them,
		// since journal fields never echo back what was written.)
		const result = await saveRecord("incident", sysId, data, {
			baseline: form?.data,
		});

		if (result.status === "partial") {
			// Saved, but not as submitted. Report which fields the server replaced
			// and keep the dialog open rather than closing over the discarded edits.
			// Group by field rather than building the map directly: two reasons for
			// one field must both survive, which is also what `useGlideSubmit` does
			// for the wired-up path.
			const byField: Record<string, string[]> = {};
			for (const fe of result.fieldErrors) {
				byField[fe.field] = [...(byField[fe.field] ?? []), fe.message];
			}
			setFieldErrors(byField);
			const replaced = Object.keys(byField);
			if (replaced.length > 0) {
				setFormMessages([
					{
						level: "caution",
						message: `Saved, but the server replaced what you entered for: ${replaced.join(", ")}`,
					},
				]);
			}
			return;
		}

		onSaved();
	};

	// The loaded form carries every field value (`selective` only limits what
	// renders), so the incident number is available for the title even though
	// it isn't one of the editable fields.
	const number = String(form?.displayValues.number ?? form?.data.number ?? "");
	const title = isEditing
		? `Edit ${number || "Incident"}`
		: "Create New Incident";

	return (
		<Dialog open onOpenChange={(open) => !open && onClose()}>
			<DialogContent className="im-dialog">
				<DialogTitle>{title}</DialogTitle>

				{error && (
					<p className="im-dialog__error">Failed to load form: {error}</p>
				)}
				{!error && !form && <p className="im-dialog__loading">Loading…</p>}

				{form && (
					<NowForm
						schema={form.schema}
						ui={form.ui}
						defaultData={form.data}
						displayValues={form.displayValues}
						selective
						actions={{
							submit: {
								onSubmit: handleSubmit,
								label: isEditing ? "Update" : "Create",
							},
						}}
					>
						<NowField name="short_description" />
						<NowField name="description" />
						<NowField name="state" />
						<NowField name="impact" />
					</NowForm>
				)}
			</DialogContent>
		</Dialog>
	);
}
