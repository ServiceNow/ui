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
 *
 * Either mode accepts `groupBy` to bucket rows under collapsible headers —
 * server-side in table mode (real per-group totals), client-side in data mode:
 *
 *        <NowList table="incident" groupBy="priority" columns={columns} />
 */

import {
	ChevronDownIcon,
	ChevronLeftIcon,
	ChevronRightIcon,
	DotsVerticalIcon,
	DoubleArrowLeftIcon,
	DoubleArrowRightIcon,
	StackIcon,
} from "@radix-ui/react-icons";
import type { ListGroup, ListRecord } from "@servicenow/core-components";
import React from "react";
import { useGlideList } from "../../hooks/useGlideList";
import { cx } from "../../lib/cx";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "./DropdownMenu";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "./Select";

export type NowListColumn = {
	/** Field name on the record (key into `record.fields`). */
	field: string;
	/** Header label. Defaults to the field name. */
	label?: React.ReactNode;
	/** Show the raw stored value instead of the display value. */
	raw?: boolean;
	/** Fully custom cell renderer; receives the whole row. */
	render?: (record: ListRecord) => React.ReactNode;
	/** Fixed column width (e.g. `120` or `'20%'`). */
	width?: number | string;
	/** Cell text alignment. Defaults to `start`. */
	align?: "start" | "center" | "end";
	/** Opt a column out of server-side sorting (table mode). Default sortable. */
	sortable?: boolean;
	/**
	 * Opt a column out of the group-by header menu. In table mode this is
	 * inherited from the layout's `isGroupable` unless set explicitly; in data
	 * mode columns are groupable by default. Default groupable.
	 */
	groupable?: boolean;
};

/** Sort state: a field and direction. */
export type NowListSort = { field: string; dir: "asc" | "desc" };

type CommonProps = {
	columns?: NowListColumn[];
	className?: string;
	/** Accessible list title, shown above the table. */
	caption?: React.ReactNode;
	/** Called when a row is clicked or activated via keyboard. Makes rows interactive. */
	onRowClick?: (record: ListRecord) => void;
	/** Row key. Defaults to the record's sys_id (falling back to index). */
	getRowKey?: (record: ListRecord, index: number) => string;
	/** Shown when there are zero rows. Defaults to "No records." */
	emptyMessage?: React.ReactNode;
	/**
	 * Group rows by a field, rendering each distinct value as a collapsible
	 * section with a header and row count.
	 *
	 * Table mode: grouping is server-side (a `GROUPBY` clause), so each group's
	 * count is the true total across all matching rows, and the footer pages
	 * through the groups (total from the layout's `groupCount`); the size
	 * selector sets how many rows show per group. Data mode: grouping is
	 * client-side over the supplied rows. Either way the label is the field's
	 * display value.
	 */
	defaultGroupBy?: string;
};

type TableModeProps = CommonProps & {
	/** Glide table name. The list fetches its own rows. */
	table: string;
	/** Encoded query (`sysparm_query`), e.g. `active=true`. */
	query?: string;
	/** Initial page size (rows per fetch). The "records per page" selector
	 *  changes it thereafter. Defaults to 50. */
	defaultLimit?: number;
	/** Restrict fetched fields. Defaults to the `columns` fields (+ sys_id). */
	fields?: string[];
	view?: string;
	/**
	 * Initial sort. Clicking a column header changes it (server-side).
	 * When omitted, the list follows the table's configured default order.
	 */
	defaultSort?: NowListSort;
	/** Show the pager footer + page through results. Defaults to true. */
	paginated?: boolean;
	/** Options for the "records per page" selector. Defaults to [10, 20, 50, 100]. */
	pageSizeOptions?: number[];
	records?: never;
};

type DataModeProps = CommonProps & {
	/** Pre-fetched rows in {@link ListRecord} shape. */
	records: ListRecord[];
	table?: never;
	query?: never;
	defaultLimit?: never;
	fields?: never;
	view?: never;
	defaultSort?: never;
	paginated?: never;
	pageSizeOptions?: never;
};

export type NowListProps = TableModeProps | DataModeProps;

export function NowList(props: NowListProps) {
	return "table" in props && typeof props.table === "string" ? (
		<GlideBackedList {...(props as TableModeProps)} />
	) : (
		<DataList {...(props as DataModeProps)} />
	);
}

/* ─── table mode: server-side sort + pagination ─── */

type PaginationState = {
	offset: number;
	/** The size selector's value: records-per-page, or rows-per-group when grouped. */
	pageSize: number;
	/**
	 * Stride the pager navigates by — how many of `total` advance per page.
	 * Equals `pageSize` ungrouped; grouped it's the server's groups-per-page
	 * window, which is independent of `pageSize` (= rows per group). Defaults
	 * to `pageSize` when omitted.
	 */
	pageStep?: number;
	count: number;
	total?: number;
	pageSizeOptions: number[];
	/** Jump to a 0-based page index. */
	goToPage: (pageIndex: number) => void;
	/** Change page size (resets to the first page). */
	onPageSize: (size: number) => void;
	/**
	 * Grouped mode: `count`/`total` count groups (not records) and the pager
	 * pages through groups by `pageStep`. The size selector still sets
	 * `pageSize` = rows shown per group.
	 */
	grouped?: boolean;
};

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
		// `groupBy` prop seeds the initial grouping; the column-header menu drives
		// it thereafter. In table mode grouping is server-side (passed to the
		// loader below), so the raw prop must not also reach ListView as `groupBy`.
		defaultGroupBy: initialGroupBy,
		...rest
	} = props;

	// `null` means "no explicit sort" — let the platform apply the table's
	// configured default order, which it reports back as `serverDefaultSort`.
	const [sort, setSort] = React.useState<NowListSort | null>(
		defaultSort ?? null,
	);
	const [groupBy, setGroupBy] = React.useState<string | undefined>(
		initialGroupBy,
	);
	const [pageSize, setPageSize] = React.useState(defaultLimit);
	const [offset, setOffset] = React.useState(0);
	// The platform pages grouped results by a fixed server-side window (≈ its
	// default list page size), independent of the request `limit` (which caps
	// rows *within* each group). It isn't reported directly, so we learn it from
	// the first page that has more groups to come — see below. `null` until then.
	const [groupWindow, setGroupWindow] = React.useState<number | null>(null);

	// Changing the grouping re-buckets server-side, so reset to the first page
	// and forget the learned group window (the new field re-paginates).
	function handleGroupBy(field: string | undefined) {
		setOffset(0);
		setGroupWindow(null);
		setGroupBy(field);
	}

	// Default the fetched field set to the declared columns so the request
	// is no wider than what's rendered.
	const fetchFields =
		fields ?? (columns?.length ? columns.map((c) => c.field) : undefined);
	const {
		records,
		total,
		columns: layoutColumns,
		defaultSort: serverDefaultSort,
		groups,
		groupCount,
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
		groupBy,
	});

	const grouped = !!groupBy;

	// Learn the server's groups-per-page window the first time we see a page
	// that doesn't include the last group (a full window). It's a fixed server
	// default — once known it stays put, so the pager can step by groups rather
	// than by `pageSize` (which is rows per group while grouped).
	React.useEffect(() => {
		if (
			grouped &&
			groupWindow == null &&
			groups &&
			groupCount != null &&
			groupCount > groups.length
		) {
			setGroupWindow(groups.length);
		}
	}, [grouped, groupWindow, groups, groupCount]);

	// When the consumer hasn't sorted explicitly, follow (and display) the
	// table's default order the platform reported.
	const activeSort = sort ?? serverDefaultSort ?? null;

	// Headers come from the layout's column metadata (the `label` in the gql
	// response). When the consumer supplied `columns`, keep their order and any
	// explicit overrides but fill the label/sortability from the layout so an
	// unlabelled column shows the gql label rather than the bare field name.
	// With no `columns` prop, derive the column set entirely from the layout.
	const layoutByField = React.useMemo(
		() => new Map(layoutColumns.map((c) => [c.name, c])),
		[layoutColumns],
	);
	const effectiveColumns: NowListColumn[] | undefined = columns?.length
		? columns.map((col) => {
				const layout = layoutByField.get(col.field);
				if (!layout) return col;
				return {
					...col,
					label: col.label ?? layout.label,
					sortable: col.sortable ?? layout.sortable,
					groupable: col.groupable ?? layout.groupable,
				};
			})
		: layoutColumns.length
			? layoutColumns.map(
					(c): NowListColumn => ({
						field: c.name,
						label: c.label,
						sortable: c.sortable,
						groupable: c.groupable,
					}),
				)
			: undefined;

	// Clicking a header cycles asc → desc → table default, and resets to
	// page 1. The cycle starts from whatever sort is currently shown (the
	// explicit sort, or the platform default when none is set).
	function handleSort(field: string) {
		setOffset(0);
		setSort((prev) => {
			const current = prev ?? serverDefaultSort ?? null;
			if (!current || current.field !== field) return { field, dir: "asc" };
			if (current.dir === "asc") return { field, dir: "desc" };
			return null;
		});
	}

	if (error) {
		return (
			<div className={cx("ds-list", props.className)}>
				<div className="ds-list__status ds-list__status--error">
					Error loading {table}: {error}
				</div>
			</div>
		);
	}
	if (records === null) {
		// First load only — refetches keep the previous rows visible.
		return (
			<div className={cx("ds-list", props.className)}>
				<div className="ds-list__status">Loading…</div>
			</div>
		);
	}

	// While grouped, `offset` pages the groups and the footer counts groups
	// (total is `groupCount`); the pager steps by the server's group window, not
	// by `pageSize` (which sets rows per group). Ungrouped, it pages records as
	// usual and the stride is `pageSize`.
	// Fall back to `groups?.length` (current page's group count) when the window
	// hasn't been learned yet — that IS the window on the first page.
	const groupsPerPage = grouped
		? (groupWindow ?? groups?.length ?? 1)
		: pageSize;
	const pagination: PaginationState | undefined = paginated
		? {
				offset,
				pageSize,
				pageStep: groupsPerPage,
				count: grouped ? (groups?.length ?? 0) : records.length,
				total: grouped ? groupCount : total,
				pageSizeOptions,
				grouped,
				goToPage: (pageIndex) =>
					setOffset(Math.max(0, pageIndex) * groupsPerPage),
				onPageSize: (size) => {
					setPageSize(size);
					setOffset(0);
				},
			}
		: undefined;

	return (
		<ListView
			records={records}
			columns={effectiveColumns}
			sort={activeSort}
			onSort={handleSort}
			pagination={pagination}
			loading={loading}
			groups={groups}
			defaultGroupBy={groupBy}
			onGroupByChange={handleGroupBy}
			{...rest}
		/>
	);
}

/* ─── data mode ─── */

function DataList(props: DataModeProps) {
	const { records, defaultGroupBy: initialGroupBy, ...rest } = props;
	// Grouping is client-side here; the header menu drives it from the prop seed.
	const [groupBy, setGroupBy] = React.useState<string | undefined>(
		initialGroupBy,
	);
	return (
		<ListView
			records={records}
			defaultGroupBy={groupBy}
			onGroupByChange={setGroupBy}
			{...rest}
		/>
	);
}

/* ─── presentation ─── */

type ListViewProps = CommonProps & {
	records: ListRecord[];
	sort?: NowListSort | null;
	onSort?: (field: string) => void;
	pagination?: PaginationState;
	loading?: boolean;
	/**
	 * Server-computed group buckets (table mode). When present they're rendered
	 * directly — their `count` is the true total across all matching rows. Takes
	 * precedence over client-side grouping by `groupBy`.
	 */
	groups?: ListGroup[];
	/**
	 * Change the grouped field (or clear it with `undefined`). When provided,
	 * each column header gets a menu to group by / ungroup that column.
	 */
	onGroupByChange?: (field: string | undefined) => void;
};

/** A run of records sharing the same `groupBy` value. */
type RecordGroup = {
	/** The raw field value — stable React key, even when the label is empty. */
	key: string;
	/** Header label: the field's display value (or "(empty)" when blank). */
	label: React.ReactNode;
	/** Total in the group. Server-side total when grouped server-side; else the
	 *  count of loaded rows. */
	count?: number;
	records: ListRecord[];
};

const EMPTY_GROUP_LABEL = "(empty)";

/**
 * Bucket records by a field's value, preserving first-seen order so groups
 * follow the active sort. Rows sharing a value are collected into one group
 * even when they aren't adjacent. The label is the field's display value.
 */
function groupRecords(records: ListRecord[], field: string): RecordGroup[] {
	const groups: RecordGroup[] = [];
	const byKey = new Map<string, RecordGroup>();
	for (const record of records) {
		const fv = record.fields[field];
		const key = fv?.value ?? "";
		let group = byKey.get(key);
		if (!group) {
			group = {
				key,
				label: (fv && (fv.displayValue || fv.value)) || EMPTY_GROUP_LABEL,
				records: [],
			};
			byKey.set(key, group);
			groups.push(group);
		}
		group.records.push(record);
	}
	return groups;
}

/**
 * Per-column header dropdown. Offers "Group by {label}" — or "Remove grouping"
 * when this column is the active group. Rendered only when grouping is wired up
 * (an `onGroupByChange` handler is available).
 */
function ColumnHeaderMenu({
	label,
	grouped,
	onGroup,
	onUngroup,
}: {
	label: React.ReactNode;
	grouped: boolean;
	onGroup: () => void;
	onUngroup: () => void;
}) {
	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				className="ds-list__th-menu"
				aria-label="Column options"
			>
				<DotsVerticalIcon />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="start">
				{grouped ? (
					<DropdownMenuItem onSelect={onUngroup}>
						Ungroup by {label}
					</DropdownMenuItem>
				) : (
					<DropdownMenuItem onSelect={onGroup}>
						Group by {label}
					</DropdownMenuItem>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	);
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
	defaultGroupBy: groupBy,
	groups: serverGroups,
	onGroupByChange,
}: ListViewProps) {
	const cols = columns?.length ? columns : inferColumns(records);
	const clickable = typeof onRowClick === "function";
	const canSort = (col: NowListColumn) =>
		!!onSort && col.sortable !== false && !!col.field;
	const canGroup = (col: NowListColumn) =>
		!!onGroupByChange && !!col.field && col.groupable !== false;

	// Tracks which groups are *expanded* — groups default to collapsed, so a
	// freshly applied grouping starts fully collapsed.
	const [expandedGroups, setExpandedGroups] = React.useState<
		ReadonlySet<string>
	>(() => new Set());
	// Reset the expanded set whenever the grouped field changes, so re-grouping
	// (even by a field whose values collide with the previous one's) starts
	// collapsed. Adjusting state during render avoids an expanded-first flash.
	const [groupedField, setGroupedField] = React.useState(groupBy);
	if (groupBy !== groupedField) {
		setGroupedField(groupBy);
		setExpandedGroups(new Set());
	}
	const toggleGroup = (key: string) =>
		setExpandedGroups((prev) => {
			const next = new Set(prev);
			if (next.has(key)) next.delete(key);
			else next.add(key);
			return next;
		});

	// Server groups (table mode) win — their counts are true totals. Otherwise
	// group client-side over the loaded rows when a `groupBy` was given.
	const groups: RecordGroup[] | null = serverGroups
		? serverGroups.map((g) => ({
				key: g.value,
				label: g.label || EMPTY_GROUP_LABEL,
				count: g.count,
				records: g.records,
			}))
		: groupBy
			? groupRecords(records, groupBy)
			: null;

	// Grouped layout adds a leading gutter column (the group toggles + the
	// expand/collapse-all header control live there), so rows gain a leading cell.
	const grouped = groups != null;

	// Expand/collapse-all: when every group is collapsed, expand all; else collapse all.
	const groupKeys = groups ? groups.map((g) => g.key) : [];
	const allCollapsed =
		groupKeys.length > 0 && groupKeys.every((k) => !expandedGroups.has(k));
	const toggleAllGroups = () =>
		setExpandedGroups(allCollapsed ? new Set(groupKeys) : new Set());

	const renderRow = (record: ListRecord, rowIndex: number) => (
		<tr
			key={getRowKey?.(record, rowIndex) ?? record.sysId ?? rowIndex}
			className="ds-list__row"
			data-clickable={clickable || undefined}
			tabIndex={clickable ? 0 : undefined}
			onClick={clickable ? () => onRowClick?.(record) : undefined}
			onKeyDown={
				clickable
					? (e) => {
							if (e.key === "Enter" || e.key === " ") {
								e.preventDefault();
								onRowClick?.(record);
							}
						}
					: undefined
			}
		>
			{grouped ? <td className="ds-list__gutter-cell" /> : null}
			{cols.map((col, i) => (
				<td
					key={col.field || i}
					className="ds-list__cell"
					data-align={col.align}
					// Reference fields carry a link; render them link-coloured.
					data-reference={
						!col.render && record.fields[col.field]?.link ? true : undefined
					}
					style={col.width != null ? { width: col.width } : undefined}
				>
					<span className="ds-list__cell-text">{cellContent(record, col)}</span>
				</td>
			))}
		</tr>
	);

	return (
		<div
			className={cx("ds-list", className)}
			data-loading={loading || undefined}
			aria-busy={loading || undefined}
		>
			{caption ? <div className="ds-list__caption">{caption}</div> : null}

			{records.length === 0 ? (
				<div className="ds-list__status">{emptyMessage ?? "No records."}</div>
			) : (
				<div className="ds-list__scroll">
					<table className="ds-list__table">
						<thead className="ds-list__head">
							<tr>
								{grouped ? (
									<th scope="col" className="ds-list__th ds-list__gutter-th">
										<button
											type="button"
											className="ds-list__expand-all"
											onClick={toggleAllGroups}
											aria-expanded={!allCollapsed}
											aria-label={
												allCollapsed
													? "Expand all groups"
													: "Collapse all groups"
											}
										>
											{allCollapsed ? (
												<ChevronRightIcon />
											) : (
												<ChevronDownIcon />
											)}
										</button>
									</th>
								) : null}
								{cols.map((col, i) => {
									const active = sort?.field === col.field ? sort : null;
									return (
										<th
											key={col.field || i}
											scope="col"
											className="ds-list__th"
											data-align={col.align}
											aria-sort={
												active
													? active.dir === "asc"
														? "ascending"
														: "descending"
													: canSort(col)
														? "none"
														: undefined
											}
											style={
												col.width != null ? { width: col.width } : undefined
											}
										>
											<div className="ds-list__th-inner">
												<span className="ds-list__th-main">
													{canSort(col) ? (
														<button
															type="button"
															className="ds-list__sort"
															onClick={() => onSort?.(col.field)}
														>
															{col.label ?? col.field}
															<span
																className="ds-list__sort-arrow"
																aria-hidden="true"
															>
																{active
																	? active.dir === "asc"
																		? "↑"
																		: "↓"
																	: ""}
															</span>
														</button>
													) : (
														<span className="ds-list__th-label">
															{col.label ?? col.field}
														</span>
													)}
													{groupBy === col.field ? (
														<StackIcon className="ds-list__th-group-icon" />
													) : null}
												</span>
												{canGroup(col) ? (
													<ColumnHeaderMenu
														label={col.label ?? col.field}
														grouped={groupBy === col.field}
														onGroup={() => onGroupByChange?.(col.field)}
														onUngroup={() => onGroupByChange?.(undefined)}
													/>
												) : null}
											</div>
										</th>
									);
								})}
							</tr>
						</thead>
						{groups ? (
							// Grouped: one <tbody> per group, with a collapsible header
							// row spanning every column. `rowIndex` runs across all
							// groups so row keys and getRowKey indices stay unique.
							(() => {
								let rowIndex = 0;
								return groups.map((group) => {
									const isCollapsed = !expandedGroups.has(group.key);
									return (
										<tbody key={group.key} className="ds-list__group">
											<tr className="ds-list__group-row">
												<td
													className="ds-list__group-cell"
													colSpan={cols.length + 1}
												>
													<button
														type="button"
														className="ds-list__group-toggle"
														aria-expanded={!isCollapsed}
														onClick={() => toggleGroup(group.key)}
													>
														<span
															className="ds-list__group-chevron"
															aria-hidden="true"
														>
															{isCollapsed ? (
																<ChevronRightIcon />
															) : (
																<ChevronDownIcon />
															)}
														</span>
														<span className="ds-list__group-label">
															{group.label}
														</span>
														<span className="ds-list__group-count">
															{group.count ?? group.records.length}
														</span>
													</button>
												</td>
											</tr>
											{isCollapsed
												? null
												: group.records.map((record) =>
														renderRow(record, rowIndex++),
													)}
										</tbody>
									);
								});
							})()
						) : (
							<tbody>
								{records.map((record, rowIndex) => renderRow(record, rowIndex))}
							</tbody>
						)}
					</table>
				</div>
			)}

			{pagination ? <Pager {...pagination} /> : null}
		</div>
	);
}

const DEFAULT_PAGE_SIZES = [10, 20, 50, 100];

function Pager({
	offset,
	pageSize,
	pageStep,
	count,
	total,
	pageSizeOptions,
	goToPage,
	onPageSize,
	grouped,
}: PaginationState) {
	// Navigation strides by `pageStep` (groups-per-page when grouped); the size
	// selector below still shows `pageSize` (rows per group when grouped).
	const step = pageStep ?? pageSize;
	const current = Math.floor(offset / step); // 0-based
	const totalPages =
		total != null ? Math.max(1, Math.ceil(total / step)) : undefined;
	const from = count === 0 ? 0 : offset + 1;
	const to = offset + count;
	const canPrev = current > 0;
	// When total is unknown, use the heuristic: a full page suggests there may be
	// more. `count >= step` (not ===) to be safe if count ever exceeds the window.
	const canNext =
		totalPages != null ? current < totalPages - 1 : count > 0 && count >= step;
	// Always offer the current size, even if it isn't one of the presets.
	// Dedupe with concat + filter (not `new Set` / `Array.from`): Prototype.js
	// on classic UI pages returns [] for `Array.from(set)`, which would empty
	// the selector.
	const sizes = [pageSize]
		.concat(pageSizeOptions)
		.filter((size, i, arr) => arr.indexOf(size) === i)
		.sort((a, b) => a - b);

	return (
		<div className="ds-list__footer">
			<span className="ds-list__count">
				Showing {from}-{to}
				{total != null ? ` of ${total}${grouped ? " groups" : ""}` : ""}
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
							item === "gap" ? (
								<span
									key={`gap-${i}`}
									className="ds-list__gap"
									aria-hidden="true"
								>
									…
								</span>
							) : (
								<button
									key={item}
									type="button"
									className="ds-list__page"
									aria-current={item === current ? "page" : undefined}
									onClick={() => goToPage(item)}
								>
									{item + 1}
								</button>
							),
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
				<Select
					value={String(pageSize)}
					onValueChange={(value) => onPageSize(Number(value))}
				>
					<SelectTrigger
						className="ds-list__pagesize-trigger"
						aria-label={grouped ? "Rows per group" : "Records per page"}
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
				<span>{grouped ? "rows per group" : "rows per page"}</span>
			</div>
		</div>
	);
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
function pageItems(current: number, totalPages: number): (number | "gap")[] {
	if (totalPages <= 7) {
		const all: (number | "gap")[] = [];
		for (let i = 0; i < totalPages; i++) all.push(i);
		return all;
	}
	const first = 0;
	const last = totalPages - 1;
	const lo = Math.max(first + 1, current - 1);
	const hi = Math.min(last - 1, current + 1);
	const items: (number | "gap")[] = [first];
	if (lo > first + 1) items.push("gap");
	for (let i = lo; i <= hi; i++) items.push(i);
	if (hi < last - 1) items.push("gap");
	items.push(last);
	return items;
}

/* ─── helpers ─── */

function cellContent(record: ListRecord, col: NowListColumn): React.ReactNode {
	if (col.render) return col.render(record);
	const fv = record.fields[col.field];
	if (!fv) return "";
	return col.raw ? fv.value : fv.displayValue || fv.value;
}

/** Infer columns from the first row's fields when none were supplied (sys_id hidden). */
function inferColumns(records: ListRecord[]): NowListColumn[] {
	const first = records[0];
	if (!first) return [];
	return Object.keys(first.fields)
		.filter((field) => field !== "sys_id")
		.map((field) => ({ field }));
}
