import { useState } from 'react'
import {
    AlertDialog,
    AlertDialogTrigger,
    AlertDialogContent,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogCancel,
    AlertDialogAction,
    Button,
} from '@servicenow/now-schema-ui-react'
import { deleteIncident } from '../services/incidentApi'

/**
 * Per-row delete button for the incident list. Confirms via <AlertDialog>,
 * then deletes through the Table API and asks the list to refresh.
 *
 * The list row is itself clickable (it opens the edit modal), so every
 * interaction here stops propagation — clicking Delete must not also trigger
 * the row's edit navigation.
 */

type DeleteIncidentButtonProps = {
    sysId: string
    /** Called after a successful delete so the caller can refresh the list. */
    onDeleted: () => void
}

export default function DeleteIncidentButton({ sysId, onDeleted }: DeleteIncidentButtonProps) {
    const [deleting, setDeleting] = useState(false)

    const handleDelete = async () => {
        setDeleting(true)
        try {
            await deleteIncident(sysId)
            onDeleted()
        } catch (err) {
            setDeleting(false)
            alert(`Failed to delete incident: ${err instanceof Error ? err.message : String(err)}`)
        }
    }

    return (
        <span onClick={(e) => e.stopPropagation()}>
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="danger" disabled={deleting}>
                        {deleting ? 'Deleting…' : 'Delete'}
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogTitle>Delete this incident?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This permanently removes the record and cannot be undone.
                    </AlertDialogDescription>
                    <AlertDialogFooter>
                        <AlertDialogCancel asChild>
                            <Button variant="secondary">Cancel</Button>
                        </AlertDialogCancel>
                        <AlertDialogAction asChild>
                            <Button variant="danger" onClick={handleDelete}>
                                Delete
                            </Button>
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </span>
    )
}
