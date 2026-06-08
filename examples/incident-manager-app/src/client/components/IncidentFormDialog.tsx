import {
    Dialog,
    DialogContent,
    DialogTitle,
    NowSchemaForm,
    NowSchemaField,
    useGlideForm,
} from '@servicenow/now-schema-ui-react'
import { updateRecord } from '@servicenow/now-schema-ui-core'
import { createIncident } from '../services/incidentApi'

/**
 * Create / edit an incident in a modal, mirroring the original hand-rolled
 * form: the same four fields (short description, description, state, impact)
 * and the same create-vs-edit behavior — just rendered by <NowSchemaForm>.
 *
 * `useGlideForm(table, sysId)` loads the table's schema + UI (and, when a
 * sys_id is given, the record's current values). `selective` plus the
 * <NowSchemaField> children below restrict the form to those four fields, in
 * markup order.
 *
 * Save path: edit goes through the library's `updateRecord` (the same
 * GlideRecord save <NowSchemaForm> wires automatically in table mode); create
 * has no library equivalent, so it posts to the Table API (see services).
 */

type IncidentFormDialogProps = {
    /** sys_id to edit, or `null` to create a new incident. */
    sysId: string | null
    /** Called after a successful save (close + refresh the list). */
    onSaved: () => void
    /** Called when the dialog is dismissed without saving. */
    onClose: () => void
}

export default function IncidentFormDialog({ sysId, onSaved, onClose }: IncidentFormDialogProps) {
    const isEditing = sysId !== null
    // ServiceNow loads a blank new-record form for the sentinel sys_id `-1`.
    const { form, error } = useGlideForm('incident', sysId ?? '-1')

    const handleSubmit = async ({
        data,
        preventDefault,
    }: {
        data: Record<string, unknown>
        preventDefault: () => void
    }) => {
        // We own persistence here (this dialog is in schema mode — there's no
        // default save to chain into), so explicit preventDefault is just
        // defensive; the form's defaultSave is undefined in schema mode anyway.
        preventDefault()
        if (isEditing) {
            await updateRecord('incident', sysId, data)
        } else {
            await createIncident(data)
        }
        onSaved()
    }

    // The loaded form carries every field value (`selective` only limits what
    // renders), so the incident number is available for the title even though
    // it isn't one of the editable fields.
    const number = String(form?.displayValues.number ?? form?.data.number ?? '')
    const title = isEditing ? `Edit ${number || 'Incident'}` : 'Create New Incident'

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="im-dialog">
                <DialogTitle>{title}</DialogTitle>

                {error && <p className="im-dialog__error">Failed to load form: {error}</p>}
                {!error && !form && <p className="im-dialog__loading">Loading…</p>}

                {form && (
                    <NowSchemaForm
                        schema={form.schema}
                        ui={form.ui}
                        defaultData={form.data}
                        displayValues={form.displayValues}
                        selective
                        onSubmit={handleSubmit}
                        submitLabel={isEditing ? 'Update' : 'Create'}
                    >
                        <NowSchemaField name="short_description" />
                        <NowSchemaField name="description" />
                        <NowSchemaField name="state" />
                        <NowSchemaField name="impact" />
                    </NowSchemaForm>
                )}
            </DialogContent>
        </Dialog>
    )
}
