// Extend Window with the ServiceNow user token the page exposes.
declare global {
    interface Window {
        g_ck: string
    }
}

/**
 * Create a new incident via the Table API.
 *
 * The component library only ships a save (`updateRecord`) path, so create is
 * handled here — same as the app's original IncidentService: POST to the
 * incident table with the page's `X-UserToken`, defaulting `caller_id` (a
 * required reference the trimmed form doesn't collect).
 */
export async function createIncident(data: Record<string, unknown>): Promise<unknown> {
    const response = await fetch('/api/now/table/incident', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'X-UserToken': window.g_ck,
        },
        body: JSON.stringify({
            caller_id: '6816f79cc0a8016401c5a33be04be441',
            ...data,
        }),
    })

    if (!response.ok) {
        const errorData = await response.json().catch(() => null)
        throw new Error(errorData?.error?.message || `HTTP error ${response.status}`)
    }

    return response.json()
}

/**
 * Delete an incident by sys_id via the Table API — the library ships no
 * delete path, so this matches the app's original IncidentService.
 */
export async function deleteIncident(sysId: string): Promise<void> {
    const response = await fetch(`/api/now/table/incident/${encodeURIComponent(sysId)}`, {
        method: 'DELETE',
        headers: {
            Accept: 'application/json',
            'X-UserToken': window.g_ck,
        },
    })

    if (!response.ok) {
        const errorData = await response.json().catch(() => null)
        throw new Error(errorData?.error?.message || `HTTP error ${response.status}`)
    }
}
