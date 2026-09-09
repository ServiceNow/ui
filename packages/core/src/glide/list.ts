/**
 * High-level loader for a Glide record list.
 *
 *     const { records, total, columns } = await loadGlideList('incident', {
 *         fields: ['number', 'short_description', 'priority', 'state'],
 *         query: 'active=true',
 *         orderBy: 'number',
 *         limit: 50,
 *     })
 *     // records[0].sysId            — stable row key
 *     // records[0].fields.number    — { value, displayValue }
 *     // columns[0]                  — { name, label, internalType, … }
 *
 * Thin wrapper over {@link fetchRecordList} (the `GlideListLayout` GraphQL
 * backend). Drop down to that directly if you need to tweak the request.
 */

import {
	fetchRecordList,
	type RecordListResult,
	type RecordListVariables,
} from "./api";
import type { RequestOptions } from "./config";

/** @category List API */
export type LoadGlideListOptions = Omit<RecordListVariables, "table"> &
	RequestOptions;

/** @category List API */
export type LoadGlideListResult = RecordListResult;

/**
 * Fetch a page of records for `table`. Thin wrapper over
 * {@link fetchRecordList} — see {@link LoadGlideListOptions} for the
 * accepted filters, sort, paging, and grouping options.
 *
 * @category List API
 */
export async function loadGlideList(
	table: string,
	options: LoadGlideListOptions = {},
): Promise<LoadGlideListResult> {
	return fetchRecordList({ table, ...options });
}
