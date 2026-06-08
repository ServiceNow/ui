/**
 * <NowList> — a record list for the terminal (Ink), the analogue of the React
 * adapter's <NowList>. Same two-mode API:
 *
 *   1. Table mode (Glide-backed) — the list fetches its own rows via the
 *      `loadGlideList` core loader (the `GlideListLayout` GraphQL backend),
 *      with server-side ordering and paging (limit/offset, total from the
 *      layout's `count`). Columns + labels come from the resolved list layout.
 *
 *        <NowList table="incident" defaultLimit={10} onRowClick={r => …} />
 *
 *   2. Data mode (BYO) — the consumer supplies the rows (already in
 *      {@link ListRecord} shape) and owns fetching and paging.
 *
 *        <NowList records={records} columns={columns} onRowClick={r => …} />
 *
 * Interaction model — the list owns one keyboard stream (`useInput`):
 *   ↑ / ↓        move the row cursor
 *   Enter        activate the selected row (`onRowClick`)
 *   ← / →        previous / next page (table mode, paginated)
 *
 * Columns are laid out to fit the terminal width; cells that overflow are
 * truncated. When more columns exist than fit, the trailing ones are dropped
 * and a "+N more" marker is shown in the header.
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Box, Text, useInput, useStdin, useStdout } from 'ink'
import type { ListRecord } from '@servicenow/now-schema-ui-core'
import { useGlideList, type ListSort } from '../hooks/useGlideList'

export type NowListColumn = {
    /** Field name on the record (key into `record.fields`). */
    field: string
    /** Header label. Defaults to the layout label, then the field name. */
    label?: string
    /** Show the raw stored value instead of the display value. */
    raw?: boolean
    /** Fully custom cell renderer; receives the whole row. Returns a string. */
    render?: (record: ListRecord) => string
    /** Relative column width weight (defaults to 1). */
    weight?: number
    /** Whether the column can drive server-side sorting. Defaults to true. */
    sortable?: boolean
}

type CommonProps = {
    columns?: NowListColumn[]
    /** Called when a row is activated (Enter). */
    onRowClick?: (record: ListRecord) => void
    /** Shown when there are zero rows. Defaults to "No records." */
    emptyMessage?: string
    /** Caption shown above the table. */
    caption?: string
    /**
     * Called when the list enters/leaves a modal sub-mode (sort, page size).
     * Ink dispatches each keypress to every active input handler, so a host
     * that also binds Esc (e.g. to quit) should ignore it while this is `true`
     * — otherwise Esc would both close the sub-mode and trigger the host.
     */
    onBusyChange?: (busy: boolean) => void
}

type TableModeProps = CommonProps & {
    /** Glide table name. The list fetches its own rows. */
    table: string
    /** Encoded query (`sysparm_query`), e.g. `active=true`. */
    query?: string
    /** Rows per page. Defaults to 10. */
    defaultLimit?: number
    /** Restrict fetched fields. Defaults to the layout's columns. */
    fields?: string[]
    view?: string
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
}

export type NowListProps = TableModeProps | DataModeProps

export function NowList(props: NowListProps) {
    return 'table' in props && typeof props.table === 'string' ? (
        <GlideBackedList {...(props as TableModeProps)} />
    ) : (
        <DataList {...(props as DataModeProps)} />
    )
}

/* ─── table mode: server-side paging ─── */

function GlideBackedList(props: TableModeProps) {
    const { table, query, defaultLimit = 10, fields, view, columns, ...rest } = props
    const [offset, setOffset] = useState(0)
    const [pageSize, setPageSize] = useState(defaultLimit)
    // User-chosen sort; undefined falls back to the platform's default sort.
    const [sort, setSort] = useState<ListSort | undefined>(undefined)

    const fetchFields = fields ?? (columns?.length ? columns.map((c) => c.field) : undefined)
    const { records, total, columns: layoutColumns, defaultSort, loading, error } = useGlideList(table, {
        query,
        limit: pageSize,
        offset,
        fields: fetchFields,
        view,
        orderBy: sort?.field,
        orderDir: sort?.dir,
    })

    // Headers come from the layout's column metadata. When the consumer
    // supplied `columns`, keep their order/overrides but fill the label and
    // sortability from the layout; otherwise derive the set from the layout.
    const layoutByField = useMemo(() => new Map(layoutColumns.map((c) => [c.name, c])), [layoutColumns])
    const effectiveColumns: NowListColumn[] | undefined = columns?.length
        ? columns.map((col) => ({
              ...col,
              label: col.label ?? layoutByField.get(col.field)?.label,
              sortable: col.sortable ?? layoutByField.get(col.field)?.sortable,
          }))
        : layoutColumns.length
          ? layoutColumns.map((c): NowListColumn => ({ field: c.name, label: c.label, sortable: c.sortable }))
          : undefined

    // The sort actually in effect: the user's choice, else the platform default.
    const effectiveSort = sort ?? defaultSort

    // Set/toggle the sort column. Picking the active column flips direction;
    // a new column starts ascending. Sorting resets to the first page.
    const toggleSort = useCallback(
        (field: string) => {
            setSort((prev) => {
                const current = prev ?? defaultSort
                if (current?.field === field) {
                    return { field, dir: current.dir === 'asc' ? 'desc' : 'asc' }
                }
                return { field, dir: 'asc' }
            })
            setOffset(0)
        },
        [defaultSort]
    )

    const changePageSize = useCallback((n: number) => {
        setPageSize(n)
        setOffset(0)
    }, [])

    if (error) {
        return (
            <Text color="red">
                Error loading {table}: {error}
            </Text>
        )
    }
    if (records === null) {
        // First load only — refetches keep the previous rows visible.
        return <Text dimColor>Loading…</Text>
    }

    return (
        <ListView
            records={records}
            columns={effectiveColumns}
            loading={loading}
            sort={effectiveSort}
            onToggleSort={toggleSort}
            onChangePageSize={changePageSize}
            pagination={{
                offset,
                pageSize,
                count: records.length,
                total,
                prevPage: () => setOffset((o) => Math.max(0, o - pageSize)),
                nextPage: () => setOffset((o) => o + pageSize),
            }}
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

type PaginationState = {
    offset: number
    pageSize: number
    count: number
    total?: number
    prevPage: () => void
    nextPage: () => void
}

type ListViewProps = CommonProps & {
    records: ListRecord[]
    pagination?: PaginationState
    loading?: boolean
    /** The sort currently in effect (drives the header ▲/▼ indicator). */
    sort?: ListSort
    /** Set/toggle the sort on a column (table mode). */
    onToggleSort?: (field: string) => void
    /** Change the page size (table mode). */
    onChangePageSize?: (n: number) => void
}

const MIN_COL_WIDTH = 8
const GAP = 1

/** Page-size presets the `p` control steps through. */
const PAGE_SIZES = [5, 10, 15, 20, 25, 50, 100]

/** Interaction modes the list cycles through via keyboard. */
type ListMode = 'normal' | 'sort' | 'pagesize'

function ListView({
    records,
    columns,
    onRowClick,
    emptyMessage,
    caption,
    pagination,
    loading,
    sort,
    onToggleSort,
    onChangePageSize,
    onBusyChange,
}: ListViewProps) {
    const cols = columns?.length ? columns : inferColumns(records)
    const { stdout } = useStdout()
    const interactive = Boolean(useStdin().isRawModeSupported)

    const [selected, setSelected] = useState(0)
    // Clamp the cursor when the row set shrinks (e.g. last page).
    useEffect(() => {
        setSelected((s) => Math.min(s, Math.max(0, records.length - 1)))
    }, [records.length])
    // Reset to the top of each freshly loaded page.
    useEffect(() => {
        setSelected(0)
    }, [pagination?.offset])

    const canPrev = pagination ? pagination.offset > 0 : false
    const canNext = pagination
        ? pagination.total != null
            ? pagination.offset + pagination.count < pagination.total
            : pagination.count === pagination.pageSize
        : false

    // Lay columns out to fit the terminal. Drop trailing columns that don't
    // fit at the minimum width, then distribute the remaining space by weight.
    const marker = 2 // "❯ " / "  " row cursor
    const totalWidth = Math.max(MIN_COL_WIDTH, (stdout?.columns ?? 80) - marker)
    const fit = Math.max(1, Math.floor((totalWidth + GAP) / (MIN_COL_WIDTH + GAP)))
    const shown = cols.slice(0, fit)
    const hidden = cols.length - shown.length
    const widths = distributeWidths(shown, totalWidth)

    // Sorting and page-size controls are only meaningful in table mode (they
    // need a server round-trip), signalled by the matching callbacks.
    const canSort = Boolean(onToggleSort) && shown.some((c) => c.sortable !== false)
    const canResize = Boolean(onChangePageSize) && pagination != null

    const [mode, setMode] = useState<ListMode>('normal')
    // Column cursor for sort mode (index into `shown`).
    const [sortCursor, setSortCursor] = useState(0)
    // Candidate page size while the page-size control is open.
    const [pageSizeDraft, setPageSizeDraft] = useState(pagination?.pageSize ?? 10)

    // Leave any sub-mode if the data set changes shape out from under it.
    useEffect(() => {
        if (mode === 'sort' && !canSort) setMode('normal')
    }, [mode, canSort])

    // Let a host gate its own keybindings (e.g. Esc-to-quit) while a modal
    // sub-mode owns the keyboard.
    useEffect(() => {
        onBusyChange?.(mode !== 'normal')
    }, [mode, onBusyChange])

    const nextSortable = (from: number, step: 1 | -1): number => {
        const n = shown.length
        for (let i = 1; i <= n; i++) {
            const idx = (from + step * i + n * i) % n
            if (shown[idx]?.sortable !== false) return idx
        }
        return from
    }

    const enterSortMode = () => {
        if (!canSort) return
        const current = shown.findIndex((c) => c.field === sort?.field && c.sortable !== false)
        setSortCursor(current >= 0 ? current : nextSortable(-1, 1))
        setMode('sort')
    }

    const enterPageSizeMode = () => {
        if (!canResize) return
        setPageSizeDraft(pagination?.pageSize ?? PAGE_SIZES[1])
        setMode('pagesize')
    }

    useInput(
        (input, key) => {
            if (mode === 'sort') {
                if (key.escape) setMode('normal')
                else if (key.leftArrow) setSortCursor((c) => nextSortable(c, -1))
                else if (key.rightArrow) setSortCursor((c) => nextSortable(c, 1))
                else if (key.return) {
                    const col = shown[sortCursor]
                    if (col && col.sortable !== false) onToggleSort?.(col.field)
                }
                return
            }
            if (mode === 'pagesize') {
                if (key.escape) setMode('normal')
                else if (key.leftArrow) {
                    setPageSizeDraft((n) => {
                        const i = Math.max(0, PAGE_SIZES.indexOf(n) - 1)
                        return PAGE_SIZES[i]
                    })
                } else if (key.rightArrow) {
                    setPageSizeDraft((n) => {
                        const idx = PAGE_SIZES.indexOf(n)
                        return PAGE_SIZES[Math.min(PAGE_SIZES.length - 1, idx + 1)]
                    })
                } else if (key.return) {
                    onChangePageSize?.(pageSizeDraft)
                    setMode('normal')
                }
                return
            }
            // normal mode
            if (input === 's' || input === 'S') enterSortMode()
            else if (input === 'p' || input === 'P') enterPageSizeMode()
            else if (key.upArrow) setSelected((s) => Math.max(0, s - 1))
            else if (key.downArrow) setSelected((s) => Math.min(records.length - 1, s + 1))
            else if (key.return) {
                const record = records[selected]
                if (record) onRowClick?.(record)
            } else if (key.leftArrow && canPrev) pagination?.prevPage()
            else if (key.rightArrow && canNext) pagination?.nextPage()
        },
        { isActive: interactive }
    )

    return (
        <Box flexDirection="column">
            {caption ? (
                <Text bold>{caption}</Text>
            ) : null}

            {/* header */}
            <Box>
                <Text>{'  '}</Text>
                {shown.map((col, i) => {
                    const isSortCol = sort?.field === col.field
                    const icon = isSortCol ? (sort?.dir === 'desc' ? ' ▼' : ' ▲') : ''
                    const picking = mode === 'sort' && i === sortCursor
                    return (
                        <Box key={col.field || i} width={widths[i]} marginRight={i < shown.length - 1 ? GAP : 0}>
                            <Text
                                bold
                                color={picking ? 'yellow' : 'cyan'}
                                inverse={picking}
                                wrap="truncate"
                            >
                                {(col.label ?? col.field) + icon}
                            </Text>
                        </Box>
                    )
                })}
                {hidden > 0 ? <Text dimColor> +{hidden}</Text> : null}
            </Box>

            {/* rows */}
            {records.length === 0 ? (
                <Text dimColor>{emptyMessage ?? 'No records.'}</Text>
            ) : (
                records.map((record, rowIdx) => {
                    const isSel = interactive && mode === 'normal' && rowIdx === selected
                    return (
                        <Box key={record.sysId || rowIdx}>
                            <Text color={isSel ? 'cyan' : undefined}>{isSel ? '❯ ' : '  '}</Text>
                            {shown.map((col, i) => (
                                <Box
                                    key={col.field || i}
                                    width={widths[i]}
                                    marginRight={i < shown.length - 1 ? GAP : 0}
                                >
                                    <Text color={isSel ? 'cyan' : undefined} bold={isSel} wrap="truncate">
                                        {cellText(record, col)}
                                    </Text>
                                </Box>
                            ))}
                        </Box>
                    )
                })
            )}

            {/* footer */}
            {pagination ? (
                <Box marginTop={1} flexDirection="column">
                    <Text dimColor>
                        Showing {records.length === 0 ? 0 : pagination.offset + 1}-
                        {pagination.offset + pagination.count}
                        {pagination.total != null ? ` of ${pagination.total}` : ''}
                        {` · ${pagination.pageSize}/page`}
                        {loading ? ' · loading…' : ''}
                    </Text>
                    {interactive ? (
                        mode === 'sort' ? (
                            <Text dimColor>sort: ←/→ column · ⏎ asc/desc · Esc done</Text>
                        ) : mode === 'pagesize' ? (
                            <Text>
                                <Text dimColor>page size: ‹ </Text>
                                <Text color="yellow" bold>
                                    {pageSizeDraft}
                                </Text>
                                <Text dimColor> › · ←/→ adjust · ⏎ apply · Esc cancel</Text>
                            </Text>
                        ) : (
                            <Text dimColor>
                                ↑/↓ move · ⏎ open · ←/→ page
                                {canSort ? ' · s sort' : ''}
                                {canResize ? ' · p page size' : ''}
                            </Text>
                        )
                    ) : null}
                </Box>
            ) : null}
        </Box>
    )
}

/* ─── helpers ─── */

/** Distribute `total` columns of width across `cols` by weight, min `MIN_COL_WIDTH`. */
function distributeWidths(cols: NowListColumn[], total: number): number[] {
    if (cols.length === 0) return []
    const gaps = (cols.length - 1) * GAP
    const usable = Math.max(cols.length * MIN_COL_WIDTH, total - gaps)
    const weights = cols.map((c) => c.weight ?? 1)
    const sum = weights.reduce((a, b) => a + b, 0)
    return weights.map((w) => Math.max(MIN_COL_WIDTH, Math.floor((usable * w) / sum)))
}

function cellText(record: ListRecord, col: NowListColumn): string {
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
