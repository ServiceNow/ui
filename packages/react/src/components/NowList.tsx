/**
 * <NowList> — a record list styled like the ServiceNow Workspace list.
 *
 * Two input shapes, mutually exclusive at the type level (mirrors
 * <NowSchemaForm>):
 *
 *   1. Table mode (Glide-backed) — the list fetches its own rows via the
 *      `loadGlideList` core loader (the `GlideListLayout` GraphQL backend),
 *      with server-side sorting (clickable headers → `ORDERBY`) and pagination
 *      (limit/offset, total from the layout's `count`). Column headers come
 *      from the layout's labels (the `label` in the gql response); a `columns`
 *      prop sets order/overrides but still inherits the gql label per field
 *      unless it supplies its own.
 *
 *        <NowList
 *            table="incident"
 *            columns={[
 *                { field: 'number', label: 'Number' },
 *                { field: 'short_description', label: 'Short description' },
 *                { field: 'priority', label: 'Priority' },
 *            ]}
 *            query="active=true"
 *            defaultLimit={25}
 *            defaultSort={{ field: 'number', dir: 'desc' }}
 *        />
 *
 *   2. Data mode (BYO) — the consumer supplies the rows (already in
 *      {@link ListRecord} shape) and owns fetching, sorting, and paging.
 *
 *        <NowList records={records} columns={columns} />
 *
 * `columns` is optional in either mode: when omitted, the columns are
 * inferred from the fields present on the first row (label = field name,
 * `sys_id` excluded).
 */

import React from 'react'
import {
    ChevronLeftIcon,
    ChevronRightIcon,
    DoubleArrowLeftIcon,
    DoubleArrowRightIcon,
} from '@radix-ui/react-icons'
import type { ListRecord } from '@servicenow/now-schema-ui-core'
import { cx } from '../lib/cx'
import { useGlideList } from '../hooks/useGlideList'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './Select'

export type NowListColumn = {
    /** Field name on the record (key into `record.fields`). */
    field: string
    /** Header label. Defaults to the field name. */
    label?: React.ReactNode
    /** Show the raw stored value instead of the display value. */
    raw?: boolean
    /** Fully custom cell renderer; receives the whole row. */
    render?: (record: ListRecord) => React.ReactNode
    /** Fixed column width (e.g. `120` or `'20%'`). */
    width?: number | string
    /** Cell text alignment. Defaults to `start`. */
    align?: 'start' | 'center' | 'end'
    /** Opt a column out of server-side sorting (table mode). Default sortable. */
    sortable?: boolean
}

/** Sort state: a field and direction. */
export type NowListSort = { field: string; dir: 'asc' | 'desc' }

type CommonProps = {
    columns?: NowListColumn[]
    className?: string
    /** Accessible list title, shown above the table. */
    caption?: React.ReactNode
    /** Called when a row is clicked or activated via keyboard. Makes rows interactive. */
    onRowClick?: (record: ListRecord) => void
    /** Row key. Defaults to the record's sys_id (falling back to index). */
    getRowKey?: (record: ListRecord, index: number) => string
    /** Shown when there are zero rows. Defaults to "No records." */
    emptyMessage?: React.ReactNode
}

type TableModeProps = CommonProps & {
    /** Glide table name. The list fetches its own rows. */
    table: string
    /** Encoded query (`sysparm_query`), e.g. `active=true`. */
    query?: string
    /** Initial page size (rows per fetch). The "records per page" selector
     *  changes it thereafter. Defaults to 50. */
    defaultLimit?: number
    /** Restrict fetched fields. Defaults to the `columns` fields (+ sys_id). */
    fields?: string[]
    view?: string
    /**
     * Initial sort. Clicking a column header changes it (server-side).
     * When omitted, the list follows the table's configured default order.
     */
    defaultSort?: NowListSort
    /** Show the pager footer + page through results. Defaults to true. */
    paginated?: boolean
    /** Options for the "records per page" selector. Defaults to [10, 20, 50, 100]. */
    pageSizeOptions?: number[]
    records?: never
}

type DataModeProps = CommonProps & {
    /** Pre-fetched rows in {@link ListRecord} shape. */
    records: ListRecord[]
    table?: never
    query?: never
    defaultLimit?: never
    fields?: never
    view?: never
    defaultSort?: never
    paginated?: never
    pageSizeOptions?: never
}

export type NowListProps = TableModeProps | DataModeProps

export function NowList(props: NowListProps) {
    return 'table' in props && typeof props.table === 'string'
        ? <GlideBackedList {...(props as TableModeProps)} />
        : <DataList {...(props as DataModeProps)} />
}

/* ─── table mode: server-side sort + pagination ─── */

type PaginationState = {
    offset: number
    pageSize: number
    count: number
    total?: number
    pageSizeOptions: number[]
    /** Jump to a 0-based page index. */
    goToPage: (pageIndex: number) => void
    /** Change rows-per-page (resets to the first page). */
    onPageSize: (size: number) => void
}

function GlideBackedList(props: TableModeProps) {
    const {
        table,
        query,
        defaultLimit = 50,
        fields,
        view,
        defaultSort,
        paginated = true,
        pageSizeOptions = DEFAULT_PAGE_SIZES,
        columns,
        ...rest
    } = props

    // `null` means "no explicit sort" — let the platform apply the table's
    // configured default order, which it reports back as `serverDefaultSort`.
    const [sort, setSort] = React.useState<NowListSort | null>(defaultSort ?? null)
    const [pageSize, setPageSize] = React.useState(defaultLimit)
    const [offset, setOffset] = React.useState(0)

    // Default the fetched field set to the declared columns so the request
    // is no wider than what's rendered.
    const fetchFields = fields ?? (columns?.length ? columns.map((c) => c.field) : undefined)
    const {
        records,
        total,
        columns: layoutColumns,
        defaultSort: serverDefaultSort,
        loading,
        error,
    } = useGlideList(table, {
        query,
        limit: pageSize,
        offset,
        fields: fetchFields,
        view,
        orderBy: sort?.field,
        orderDir: sort?.dir,
    })

    // When the consumer hasn't sorted explicitly, follow (and display) the
    // table's default order the platform reported.
    const activeSort = sort ?? serverDefaultSort ?? null

    // Headers come from the layout's column metadata (the `label` in the gql
    // response). When the consumer supplied `columns`, keep their order and any
    // explicit overrides but fill the label/sortability from the layout so an
    // unlabelled column shows the gql label rather than the bare field name.
    // With no `columns` prop, derive the column set entirely from the layout.
    const layoutByField = React.useMemo(
        () => new Map(layoutColumns.map((c) => [c.name, c])),
        [layoutColumns]
    )
    const effectiveColumns: NowListColumn[] | undefined = columns?.length
        ? columns.map((col) => {
              const layout = layoutByField.get(col.field)
              if (!layout) return col
              return {
                  ...col,
                  label: col.label ?? layout.label,
                  sortable: col.sortable ?? layout.sortable,
              }
          })
        : layoutColumns.length
          ? layoutColumns.map(
                (c): NowListColumn => ({ field: c.name, label: c.label, sortable: c.sortable })
            )
          : undefined

    // Clicking a header cycles asc → desc → table default, and resets to
    // page 1. The cycle starts from whatever sort is currently shown (the
    // explicit sort, or the platform default when none is set).
    function handleSort(field: string) {
        setOffset(0)
        setSort((prev) => {
            const current = prev ?? serverDefaultSort ?? null
            if (!current || current.field !== field) return { field, dir: 'asc' }
            if (current.dir === 'asc') return { field, dir: 'desc' }
            return null
        })
    }

    if (error) {
        return (
            <div className={cx('ds-list', props.className)}>
                <div className="ds-list__status ds-list__status--error">
                    Error loading {table}: {error}
                </div>
            </div>
        )
    }
    if (records === null) {
        // First load only — refetches keep the previous rows visible.
        return (
            <div className={cx('ds-list', props.className)}>
                <div className="ds-list__status">Loading…</div>
            </div>
        )
    }

    const pagination: PaginationState | undefined = paginated
        ? {
              offset,
              pageSize,
              count: records.length,
              total,
              pageSizeOptions,
              goToPage: (pageIndex) => setOffset(Math.max(0, pageIndex) * pageSize),
              onPageSize: (size) => {
                  setPageSize(size)
                  setOffset(0)
              },
          }
        : undefined

    return (
        <ListView
            records={records}
            columns={effectiveColumns}
            sort={activeSort}
            onSort={handleSort}
            pagination={pagination}
            loading={loading}
            {...rest}
        />
    )
}

/* ─── data mode ─── */

function DataList(props: DataModeProps) {
    const { records, ...rest } = props
    return <ListView records={records} {...rest} />
}

/* ─── presentation ─── */

type ListViewProps = CommonProps & {
    records: ListRecord[]
    sort?: NowListSort | null
    onSort?: (field: string) => void
    pagination?: PaginationState
    loading?: boolean
}

function ListView({
    records,
    columns,
    className,
    caption,
    onRowClick,
    getRowKey,
    emptyMessage,
    sort,
    onSort,
    pagination,
    loading,
}: ListViewProps) {
    const cols = columns?.length ? columns : inferColumns(records)
    const clickable = typeof onRowClick === 'function'
    const canSort = (col: NowListColumn) => !!onSort && col.sortable !== false && !!col.field

    return (
        <div
            className={cx('ds-list', className)}
            data-loading={loading || undefined}
            aria-busy={loading || undefined}
        >
            {caption ? <div className="ds-list__caption">{caption}</div> : null}

            {records.length === 0 ? (
                <div className="ds-list__status">{emptyMessage ?? 'No records.'}</div>
            ) : (
                <div className="ds-list__scroll">
                <table className="ds-list__table">
                    <thead className="ds-list__head">
                        <tr>
                            {cols.map((col, i) => {
                                const active = sort?.field === col.field ? sort : null
                                return (
                                    <th
                                        key={col.field || i}
                                        scope="col"
                                        className="ds-list__th"
                                        data-align={col.align}
                                        aria-sort={
                                            active
                                                ? active.dir === 'asc'
                                                    ? 'ascending'
                                                    : 'descending'
                                                : canSort(col)
                                                  ? 'none'
                                                  : undefined
                                        }
                                        style={col.width != null ? { width: col.width } : undefined}
                                    >
                                        {canSort(col) ? (
                                            <button
                                                type="button"
                                                className="ds-list__sort"
                                                onClick={() => onSort?.(col.field)}
                                            >
                                                {col.label ?? col.field}
                                                <span className="ds-list__sort-arrow" aria-hidden="true">
                                                    {active ? (active.dir === 'asc' ? '↑' : '↓') : ''}
                                                </span>
                                            </button>
                                        ) : (
                                            (col.label ?? col.field)
                                        )}
                                    </th>
                                )
                            })}
                        </tr>
                    </thead>
                    <tbody>
                        {records.map((record, rowIndex) => (
                            <tr
                                key={getRowKey?.(record, rowIndex) ?? record.sysId ?? rowIndex}
                                className="ds-list__row"
                                data-clickable={clickable || undefined}
                                tabIndex={clickable ? 0 : undefined}
                                onClick={clickable ? () => onRowClick?.(record) : undefined}
                                onKeyDown={
                                    clickable
                                        ? (e) => {
                                              if (e.key === 'Enter' || e.key === ' ') {
                                                  e.preventDefault()
                                                  onRowClick?.(record)
                                              }
                                          }
                                        : undefined
                                }
                            >
                                {cols.map((col, i) => (
                                    <td
                                        key={col.field || i}
                                        className="ds-list__cell"
                                        data-align={col.align}
                                        // Reference fields carry a link; render them link-coloured.
                                        data-reference={
                                            !col.render && record.fields[col.field]?.link
                                                ? true
                                                : undefined
                                        }
                                        style={col.width != null ? { width: col.width } : undefined}
                                    >
                                        <span className="ds-list__cell-text">{cellContent(record, col)}</span>
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
                </div>
            )}

            {pagination ? <Pager {...pagination} /> : null}
        </div>
    )
}

const DEFAULT_PAGE_SIZES = [10, 20, 50, 100]

function Pager({ offset, pageSize, count, total, pageSizeOptions, goToPage, onPageSize }: PaginationState) {
    const current = Math.floor(offset / pageSize) // 0-based
    const totalPages = total != null ? Math.max(1, Math.ceil(total / pageSize)) : undefined
    const from = count === 0 ? 0 : offset + 1
    const to = offset + count
    const canPrev = current > 0
    const canNext = totalPages != null ? current < totalPages - 1 : count === pageSize
    // Always offer the current size, even if it isn't one of the presets.
    // Dedupe with concat + filter (not `new Set` / `Array.from`): Prototype.js
    // on classic UI pages returns [] for `Array.from(set)`, which would empty
    // the selector.
    const sizes = [pageSize]
        .concat(pageSizeOptions)
        .filter((size, i, arr) => arr.indexOf(size) === i)
        .sort((a, b) => a - b)

    return (
        <div className="ds-list__footer">
            <span className="ds-list__count">
                Showing {from}-{to}
                {total != null ? ` of ${total}` : ''}
            </span>

            <nav className="ds-list__pages" aria-label="Pagination">
                <button
                    type="button"
                    className="ds-list__page"
                    aria-label="First page"
                    disabled={!canPrev}
                    onClick={() => goToPage(0)}
                >
                    <DoubleArrowLeftIcon />
                </button>
                <button
                    type="button"
                    className="ds-list__page"
                    aria-label="Previous page"
                    disabled={!canPrev}
                    onClick={() => goToPage(current - 1)}
                >
                    <ChevronLeftIcon />
                </button>

                {totalPages != null
                    ? pageItems(current, totalPages).map((item, i) =>
                          item === 'gap' ? (
                              <span key={`gap-${i}`} className="ds-list__gap" aria-hidden="true">
                                  …
                              </span>
                          ) : (
                              <button
                                  key={item}
                                  type="button"
                                  className="ds-list__page"
                                  aria-current={item === current ? 'page' : undefined}
                                  onClick={() => goToPage(item)}
                              >
                                  {item + 1}
                              </button>
                          )
                      )
                    : null}

                <button
                    type="button"
                    className="ds-list__page"
                    aria-label="Next page"
                    disabled={!canNext}
                    onClick={() => goToPage(current + 1)}
                >
                    <ChevronRightIcon />
                </button>
                {totalPages != null ? (
                    <button
                        type="button"
                        className="ds-list__page"
                        aria-label="Last page"
                        disabled={!canNext}
                        onClick={() => goToPage(totalPages - 1)}
                    >
                        <DoubleArrowRightIcon />
                    </button>
                ) : null}
            </nav>

            <div className="ds-list__pagesize">
                <span>Records per page</span>
                <Select value={String(pageSize)} onValueChange={(value) => onPageSize(Number(value))}>
                    <SelectTrigger
                        className="ds-list__pagesize-trigger"
                        aria-label="Records per page"
                    >
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {sizes.map((size) => (
                            <SelectItem key={size} value={String(size)}>
                                {size}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    )
}

/**
 * Page-number items with ellipsis gaps: all pages when ≤ 7, otherwise
 * first, last, the current page and its neighbours, with `gap` markers.
 * Indices are 0-based.
 *
 * Built with a plain loop rather than `Array.from({ length }, …)`: ServiceNow
 * classic UI pages load Prototype.js, whose non-spec `Array.from` ignores the
 * map function and would yield `[undefined, …]` (→ NaN page numbers).
 */
function pageItems(current: number, totalPages: number): (number | 'gap')[] {
    if (totalPages <= 7) {
        const all: (number | 'gap')[] = []
        for (let i = 0; i < totalPages; i++) all.push(i)
        return all
    }
    const first = 0
    const last = totalPages - 1
    const lo = Math.max(first + 1, current - 1)
    const hi = Math.min(last - 1, current + 1)
    const items: (number | 'gap')[] = [first]
    if (lo > first + 1) items.push('gap')
    for (let i = lo; i <= hi; i++) items.push(i)
    if (hi < last - 1) items.push('gap')
    items.push(last)
    return items
}

/* ─── helpers ─── */

function cellContent(record: ListRecord, col: NowListColumn): React.ReactNode {
    if (col.render) return col.render(record)
    const fv = record.fields[col.field]
    if (!fv) return ''
    return col.raw ? fv.value : fv.displayValue || fv.value
}

/** Infer columns from the first row's fields when none were supplied (sys_id hidden). */
function inferColumns(records: ListRecord[]): NowListColumn[] {
    const first = records[0]
    if (!first) return []
    return Object.keys(first.fields)
        .filter((field) => field !== 'sys_id')
        .map((field) => ({ field }))
}
