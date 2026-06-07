/**
 * High-level loader for a Glide record list.
 *
 *     const { records, total } = await loadGlideList('incident', {
 *         fields: ['number', 'short_description', 'priority', 'state'],
 *         query: 'active=true^ORDERBYnumber',
 *         limit: 50,
 *     })
 *     // records[0].sysId            — stable row key
 *     // records[0].fields.number    — { value, displayValue }
 *
 * Thin wrapper over {@link fetchTableRecords} (REST Table API). Drop down
 * to that directly if you need to tweak the request further.
 */

import { fetchTableRecords, type TableQueryVariables } from './api'
import type { ListRecord } from './types'

export type LoadGlideListOptions = Omit<TableQueryVariables, 'table'>

export type LoadGlideListResult = {
    records: ListRecord[]
    /** Total matching rows, when the gateway returns `X-Total-Count`. */
    total?: number
}

export async function loadGlideList(
    table: string,
    options: LoadGlideListOptions = {}
): Promise<LoadGlideListResult> {
    return fetchTableRecords({ table, ...options })
}
