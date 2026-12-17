/**
 * <NowList> — a record list styled like the ServiceNow Workspace list.
 *
 * Two input shapes, mutually exclusive at the type level (mirrors
 * <NowForm>):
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
 * A `query` business rule on the table filters rows server-side with nothing in
 * the response to say so — the page and the total just come back smaller. Treat
 * both as "what this user may see" rather than what the table holds. A row the
 * list never showed can still be read by sys_id.
 *
 * `columns` is optional in either mode. When omitted, table mode takes the
 * columns from the list layout, and data mode infers them from the first
 * row's fields (label = field name, `sys_id` excluded).
 *
 * Either mode accepts `defaultGroupBy` to bucket rows under collapsible headers
 * — server-side in table mode (real per-group totals), client-side in data mode:
 *
 *        <NowList table="incident" defaultGroupBy="priority" columns={columns} />
 *
 * A toggleable per-column filter row (operator + value, with a remove button
 * once applied) shows below the header by default — server-side in table mode
 * (composed into the query), client-side in data mode. Pass `hideFilter` to
 * drop it:
 *
 *        <NowList table="incident" columns={columns} hideFilter />
 */

import {
	ChevronDownIcon,
	ChevronLeftIcon,
	ChevronRightIcon,
	ChevronUpIcon,
	Cross2Icon,
	DotsVerticalIcon,
	DoubleArrowLeftIcon,
	DoubleArrowRightIcon,
	GearIcon,
	MixerHorizontalIcon,
	ReloadIcon,
	StackIcon,
	TrashIcon,
} from "@radix-ui/react-icons";
import {
	type AvailableColumn,
	type ChoiceDataOption,
	fetchAvailableColumns,
	fetchListFilterChoiceOptionsBatch,
	getDefaultListFilterOperatorForType,
	getListFilterOperator,
	getListFilterOperatorsForType,
	getQueryGroupBy,
	type InstanceOptions,
	isListFilterActive,
	type ListFilter,
	type ListFilterOperator,
	type ListFilterOperatorDef,
	type ListFilters,
	type ListGroup,
	type ListRecord,
	lookupReferences,
	type ReferenceOption,
	recordMatchesFilters,
	saveListColumns,
} from "@servicenow/ui-sdk";
import React from "react";
import { useGlideList } from "../../hooks/useGlideList";
import { cx } from "../../lib/cx";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogTitle,
} from "./Dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "./DropdownMenu";
import { Input } from "./Input";
import { NotificationMessage } from "./NotificationMessage";
import { useInstanceOptions } from "./NowInstanceProvider";
import { Popover, PopoverContent, PopoverTrigger } from "./Popover";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "./Select";
import { Skeleton } from "./Skeleton";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "./Tooltip";
import { Typeahead } from "./Typeahead";

/** Passed to a column's `render` and to `typeRenderers`. */
export type NowListCellContext = {
	/**
	 * Re-fetch the list, keeping its page, sort and filters — e.g. after a
	 * row's delete button removes the record. Table mode only; a no-op in data
	 * mode, where you update `records` yourself. Resolves when the fetch
	 * settles; never rejects.
	 */
	reload: () => Promise<void>;
};

export type NowListColumn = {
	/** Field name on the record (key into `record.fields`). */
	field: string;
	/**
	 * Header label. Defaults to the layout's label in table mode, and to the
	 * field name otherwise.
	 */
	label?: React.ReactNode;
	/** Show the raw stored value instead of the display value. */
	raw?: boolean;
	/** Fully custom cell renderer; receives the whole row and the list's context. */
	render?: (record: ListRecord, list: NowListCellContext) => React.ReactNode;
	/** Fixed column width (e.g. `120` or `'20%'`). */
	width?: number | string;
	/** Cell text alignment. Defaults to `start`. */
	align?: "start" | "center" | "end";
	/**
	 * Whether the column drives server-side sorting (table mode). Omitted, it
	 * inherits the list layout's `sortable`, which is `true` unless the
	 * platform marks the column unsortable. Set `false` to opt the column out,
	 * or `true` to override the layout. Data mode never sorts.
	 */
	sortable?: boolean;
	/**
	 * Whether the column offers group-by in its header menu. Omitted, it
	 * inherits the list layout's `isGroupable` in table mode (`true` unless the
	 * platform marks the column ungroupable) and is `true` in data mode. Set
	 * `false` to opt the column out, or `true` to override the layout.
	 */
	groupable?: boolean;
	/**
	 * Opt a column out of the per-column filter row (see the list's `hideFilter`
	 * prop). Set `false` to render an empty filter cell for this column instead
	 * of an operator/value control.
	 * @default true
	 */
	filterable?: boolean;
	/**
	 * The column's underlying storage type (e.g. `string`, `integer`,
	 * `reference`). Table mode takes it from the list layout for each column the
	 * layout returns, and keeps your value for any other column. In data mode,
	 * set it yourself if you want `typeRenderers` to apply.
	 */
	internalType?: string;
	/**
	 * Whether the list layout resolves this column against a `sys_choice` list
	 * (table mode only). Not implied by `internalType` — e.g. incident's
	 * `priority` and `state` report `internalType: "integer"` but are
	 * choice-backed. Drives whether the filter row fetches choice options and
	 * offers a checklist instead of a text filter. Table mode takes it from the
	 * layout for each column the layout returns, and keeps your value for any
	 * other column.
	 */
	isChoice?: boolean;
	/** The reference target's display field (such as `name`), which table-mode typed filter text matches. */
	referenceDisplayField?: string;
};

/** Sort state: a field and direction. */
export type NowListSort = {
	/** Field name to order by. */
	field: string;
	/** Ascending or descending. */
	dir: "asc" | "desc";
};

/**
 * Passed to `onColumnsChange` alongside the new column list. Call
 * `preventDefault()` to skip NowList's default save (`saveListColumns` —
 * PATCH `/api/now/ui/personalize_columns/{table}`), refetch, and re-render.
 * The default runs whenever `preventDefault()` isn't called, including when
 * `onColumnsChange` itself is omitted.
 */
export type NowListColumnsChangeEvent = {
	/** Skip the default save, refetch and re-render. */
	preventDefault: () => void;
};

/** Hover/focus delay for every tooltip in the list. */
const TOOLTIP_DELAY_MS = 300;

/** Count the applied filters in a filter map (drives the toggle badge). */
function activeFilterCount(filters: ListFilters | undefined): number {
	if (!filters) return 0;
	let count = 0;
	for (const key in filters) if (isListFilterActive(filters[key])) count++;
	return count;
}

/**
 * Props accepted in both modes.
 */
export type NowListCommonProps = {
	/**
	 * Columns to render, in order. When omitted, they're inferred — from the
	 * list layout in table mode, from the first row's fields in data mode.
	 *
	 * In table mode this is the default layout: a selection the user saves in
	 * the "Edit columns" dialog replaces it (see `onColumnsChange`).
	 */
	columns?: NowListColumn[];
	/** Extra class on the list root. */
	className?: string;
	/** Accessible list title, shown above the table. */
	caption?: React.ReactNode;
	/**
	 * Called when a row is clicked, or focused and activated with Enter or
	 * Space. Makes every row a tab stop. Clicks and keys on a control inside the row (a button, link
	 * or input in a custom cell), or in content a cell opens (a dialog or menu),
	 * don't trigger it.
	 */
	onRowClick?: (record: ListRecord) => void;
	/**
	 * Shown when there are zero rows.
	 * @default "No records."
	 */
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
	 * display value, and groups start collapsed.
	 *
	 * Read on mount only. In table mode, when this prop is omitted, a `GROUPBY`
	 * in `query` sets the group. Each column header's menu changes the grouping.
	 */
	defaultGroupBy?: string;
	/**
	 * Hide per-column filtering. By default the list shows a filter row below the
	 * header (toggleable via the "Show/Hide filters" toolbar button) where
	 * each column gets an operator (`is`, `contains`, `is empty`, …) and a value,
	 * plus a remove button once applied. Filtering is server-side in table mode
	 * (composed into the query) and client-side in data mode. Set `hideFilter` to
	 * drop the filter UI entirely; opt individual columns out with
	 * `column.filterable: false`.
	 *
	 * @default false
	 */
	hideFilter?: boolean;
	/**
	 * Keep the filter row mounted while the "Hide filters" toolbar button has it
	 * hidden, so CSS can animate it closed. While hidden the row gets
	 * `data-state="closed"`, `inert` and `aria-hidden`, so it's unreachable but
	 * still rendered: your CSS must collapse it. When the leading gutter column
	 * only exists for the filter row, the table also gets
	 * `data-gutter-collapsed`. Off, the row and that gutter unmount when hidden.
	 *
	 * On by default from `@servicenow/ui-react`, whose CSS animates the row.
	 * Off by default from `@servicenow/ui-react/unstyled`, which ships no CSS.
	 */
	keepFilterRowMounted?: boolean;
	/**
	 * Map a column's `internalType` (e.g. `"boolean"`, `"glide_date_time"`) to
	 * a cell renderer, applied across every column of that type — the type-
	 * level equivalent of a column's own `render`. When both apply to the same
	 * column, the column's `render` wins (more specific). In table mode
	 * `internalType` comes from the list layout; in data mode it's whatever you
	 * set on the column yourself.
	 */
	typeRenderers?: Record<
		string,
		(
			record: ListRecord,
			col: NowListColumn,
			list: NowListCellContext,
		) => React.ReactNode
	>;
};

/**
 * Table-mode props: the list fetches its own rows for `table`, with
 * server-side sorting, filtering, grouping, and pagination.
 */
export type NowListTableProps = NowListCommonProps & {
	/** Glide table name. The list fetches its own rows. */
	table: string;
	/**
	 * Encoded query (`sysparm_query`), e.g. `active=true`. An `ORDERBY` in the
	 * query sets the initial order. A header click replaces it. Without
	 * `defaultGroupBy`, a `GROUPBY` in the query sets the group, also when
	 * `query` changes, until the user picks a group from a column menu.
	 */
	query?: string;
	/**
	 * Initial page size (rows per fetch). The "records per page" selector
	 * changes it thereafter.
	 * @default 50
	 */
	defaultLimit?: number;
	/**
	 * Restrict fetched fields. Defaults to the `columns` fields, or to the
	 * user's saved "Edit columns" selection. When set, it also restricts that
	 * selection: a column the user adds outside `fields` renders empty.
	 * `record.sysId` is populated either way.
	 */
	fields?: string[];
	/**
	 * List view whose layout (columns and labels) applies. Falls back to the
	 * platform default when omitted.
	 */
	view?: string;
	/**
	 * Initial sort. Clicking a column header changes it (server-side).
	 * When omitted, the list follows the table's configured default order.
	 */
	defaultSort?: NowListSort;
	/**
	 * Replaces the default "Couldn't load this list." when a load fails. The
	 * underlying failure is never rendered — it reaches you via {@link onError}.
	 */
	errorMessage?: React.ReactNode;
	/**
	 * Called once per distinct load failure, with the raw failure for logging
	 * or your own messaging. The list shows its own banner for this; call
	 * `event.preventDefault()` to suppress it if you're presenting the error
	 * yourself. With no handler attached, the failure is logged to the console
	 * so it isn't lost.
	 */
	onError?: (event: ListErrorEvent) => void;
	/**
	 * Hide the pager footer and show only the first page of results.
	 */
	hidePagination?: boolean;
	/**
	 * Options for the "records per page" selector. The current page size is
	 * always offered too, even when it isn't listed.
	 * @default [10, 20, 50, 100]
	 */
	pageSizeOptions?: number[];
	/**
	 * Fired with the new column list when the user saves the "Edit columns"
	 * dialog (table mode).
	 *
	 * NowList awaits this callback first. By default it then persists the
	 * selection (`saveListColumns`, a PATCH to
	 * `/api/now/ui/personalize_columns/{table}`), refetches, and renders it in
	 * place of the `columns` prop, keeping each declared column's `render`,
	 * `width` and the rest. Call `event.preventDefault()` to take over
	 * persistence yourself: `columns` then stays in control, so apply the new
	 * selection there if you want it to render. If the callback throws, the
	 * dialog stays open and shows the error.
	 *
	 * `fetchAvailableColumns` from `@servicenow/ui-sdk` fetches the
	 * same field list, for building a custom picker.
	 */
	onColumnsChange?: (
		columns: NowListColumn[],
		event: NowListColumnsChangeEvent,
	) => void | Promise<void>;
	records?: never;
};

/** Passed to {@link NowListTableProps.onError}. */
export type ListErrorEvent = {
	/** The table whose load failed. */
	table: string;
	/** The raw failure from the data layer — diagnostic, not user-facing copy. */
	error: string;
	/** Skip the list's own default error banner for this failure. */
	preventDefault: () => void;
};

/**
 * Data-mode props: the consumer supplies the rows and owns fetching, sorting,
 * and paging. Filtering and grouping are applied client-side.
 */
export type NowListDataProps = NowListCommonProps & {
	/** Pre-fetched rows in {@link ListRecord} shape. */
	records: ListRecord[];
	table?: never;
	query?: never;
	defaultLimit?: never;
	fields?: never;
	view?: never;
	defaultSort?: never;
	errorMessage?: never;
	onError?: never;
	hidePagination?: never;
	pageSizeOptions?: never;
	onColumnsChange?: never;
};

export type NowListProps = NowListTableProps | NowListDataProps;

export function NowList(props: NowListProps) {
	return "table" in props && typeof props.table === "string" ? (
		<GlideBackedList {...(props as NowListTableProps)} />
	) : (
		<DataList {...(props as NowListDataProps)} />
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

function GlideBackedList(props: NowListTableProps) {
	const {
		table,
		query,
		defaultLimit = 50,
		fields,
		view,
		defaultSort,
		hidePagination = false,
		pageSizeOptions = DEFAULT_PAGE_SIZES,
		columns,
		// Renamed out of `...rest` so the raw prop can't reach ListView — the live
		// state is passed to it explicitly below.
		defaultGroupBy: initialGroupBy,
		onColumnsChange,
		// Error handling belongs to this component, not the view below — and
		// `onError` is a DOM event name, so it must never ride along in `rest`.
		errorMessage,
		onError,
		...rest
	} = props;

	const [columnsDialogOpen, setColumnsDialogOpen] = React.useState(false);
	// `columns` is the default layout; a selection the user saves in the "Edit
	// columns" dialog is personalization on top of it, and wins from then on.
	// `null` until they save one.
	const [personalizedFields, setPersonalizedFields] = React.useState<
		string[] | null
	>(null);
	const instance = useInstanceOptions();

	// `null` means "no explicit sort" — let the platform apply the table's
	// configured default order, which it reports back as `appliedSort`.
	const [sort, setSort] = React.useState<NowListSort | null>(
		defaultSort ?? null,
	);
	const [groupBy, setGroupBy] = React.useState<string | undefined>(
		() => initialGroupBy ?? getQueryGroupBy(query),
	);
	const [filters, setFilters] = React.useState<ListFilters>({});
	const [pageSize, setPageSize] = React.useState(defaultLimit);
	const [offset, setOffset] = React.useState(0);
	// The platform pages grouped results by a fixed server-side window (≈ its
	// default list page size), independent of the request `limit` (which caps
	// rows *within* each group). It isn't reported directly, so we learn it from
	// the first page that has more groups to come — see below. `null` until then.
	const [groupWindow, setGroupWindow] = React.useState<number | null>(null);

	// Changing the grouping re-buckets server-side, so reset to the first page
	// and forget the learned group window (the new field re-paginates).
	function applyGroupBy(field: string | undefined) {
		setOffset(0);
		setGroupWindow(null);
		setGroupBy(field);
	}

	const [groupPicked, setGroupPicked] = React.useState(false);
	function handleGroupBy(field: string | undefined) {
		setGroupPicked(true);
		applyGroupBy(field);
	}

	const [hasDefaultGroupBy] = React.useState(initialGroupBy !== undefined);
	const [groupQuery, setGroupQuery] = React.useState(query);
	if (query !== groupQuery) {
		setGroupQuery(query);
		const queryGroupBy = getQueryGroupBy(query);
		if (!hasDefaultGroupBy && !groupPicked && queryGroupBy !== groupBy) {
			applyGroupBy(queryGroupBy);
		}
	}

	// Changing a filter re-queries server-side, so reset to the first page (the
	// current offset may no longer exist in the narrowed result set). Pass `null`
	// to clear a column's filter.
	function handleFilterChange(field: string, filter: ListFilter | null) {
		setOffset(0);
		setFilters((prev) => {
			const next = { ...prev };
			if (filter === null) delete next[field];
			else next[field] = filter;
			return next;
		});
	}

	// Default the fetched field set to the declared columns so the request
	// is no wider than what's rendered.
	const fetchFields =
		fields ??
		personalizedFields ??
		(columns?.length ? columns.map((c) => c.field) : undefined);
	const {
		records,
		total,
		columns: layoutColumns,
		appliedSort,
		groups,
		groupCount,
		loading,
		error,
		reload,
	} = useGlideList(table, {
		query,
		limit: pageSize,
		offset,
		fields: fetchFields,
		view,
		orderBy: sort?.field,
		orderDir: sort?.dir,
		groupBy,
		// The loader encodes these into the query (server-side), alongside
		// sort/group — see `buildFilterQuery` in core.
		filters,
	});

	const grouped = !!groupBy;

	// Report a load failure once per distinct error, not per render. `onError`
	// may suppress the default banner, so that verdict is state the render
	// below reads. With no handler attached the failure would otherwise vanish
	// — it is no longer rendered — so log it instead of dropping it.
	const [errorSuppressed, setErrorSuppressed] = React.useState(false);
	const reportedError = React.useRef<string | null>(null);
	React.useEffect(() => {
		if (!error) {
			reportedError.current = null;
			setErrorSuppressed(false);
			return;
		}
		if (reportedError.current === error) return;
		reportedError.current = error;
		if (!onError) {
			console.error(`[ui-react] NowList failed to load ${table}: ${error}`);
			return;
		}
		let suppressed = false;
		onError({
			table,
			error,
			preventDefault: () => {
				suppressed = true;
			},
		});
		setErrorSuppressed(suppressed);
	}, [error, onError, table]);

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
	const activeSort = sort ?? appliedSort ?? null;

	// Headers come from the layout's column metadata (the `label` in the gql
	// response). When the consumer supplied `columns`, keep their order and any
	// explicit overrides but fill the label/sortability from the layout so an
	// unlabelled column shows the gql label rather than the bare field name.
	// With no `columns` prop, derive the column set entirely from the layout.
	const layoutByField = React.useMemo(
		() => new Map(layoutColumns.map((c) => [c.name, c])),
		[layoutColumns],
	);
	const declaredByField = React.useMemo(
		() => new Map((columns ?? []).map((c) => [c.field, c])),
		[columns],
	);
	// A saved selection replaces which columns render and in what order, but
	// keeps the consumer's definition (`render`, `width`, …) for any field they
	// declared — rebuilding a bare `{ field }` would drop a custom cell.
	const baseColumns = personalizedFields
		? personalizedFields.map(
				(field): NowListColumn => declaredByField.get(field) ?? { field },
			)
		: columns;
	const effectiveColumns: NowListColumn[] | undefined = baseColumns?.length
		? baseColumns.map((col) => {
				const layout = layoutByField.get(col.field);
				if (!layout) return col;
				return {
					...col,
					label: col.label ?? layout.label,
					sortable: col.sortable ?? layout.sortable,
					groupable: col.groupable ?? layout.groupable,
					internalType: layout.internalType,
					isChoice: layout.isChoice,
					referenceDisplayField:
						layout.referenceDisplayField ?? col.referenceDisplayField,
				};
			})
		: layoutColumns.length
			? layoutColumns.map(
					(c): NowListColumn => ({
						field: c.name,
						label: c.label,
						sortable: c.sortable,
						groupable: c.groupable,
						internalType: c.internalType,
						isChoice: c.isChoice,
						referenceDisplayField: c.referenceDisplayField,
					}),
				)
			: undefined;

	// The table's default order applies until the user sorts explicitly.
	// Clicking a header then just toggles that field's direction — clicking a
	// different field switches to it ascending — and resets to page 1.
	function handleSort(field: string) {
		setOffset(0);
		setSort((prev) =>
			prev && prev.field === field
				? { field, dir: prev.dir === "asc" ? "desc" : "asc" }
				: { field, dir: "asc" },
		);
	}

	// Runs the consumer's callback (if any), then — unless it called
	// `preventDefault()` — persists the selection and refetches. Awaited first
	// so an async callback can't race the default save.
	async function handleColumnsSave(
		fields: string[],
		metaByField: Map<string, AvailableColumn>,
		realFields: ReadonlySet<string> | null,
	): Promise<void> {
		let defaultPrevented = false;
		if (onColumnsChange) {
			// Preserve each field's existing column definition (`render`,
			// `width`, `align`, …) rather than rebuilding a bare {field, label} —
			// the docs recommend `setColumns(newColumns)` in this callback, which
			// would otherwise silently drop a custom cell renderer or width.
			const currentByField = new Map(
				(effectiveColumns ?? []).map((col) => [col.field, col]),
			);
			const newColumns: NowListColumn[] = fields.map(
				(field) =>
					currentByField.get(field) ?? {
						field,
						label: metaByField.get(field)?.label ?? field,
					},
			);
			await onColumnsChange(newColumns, {
				preventDefault: () => {
					defaultPrevented = true;
				},
			});
		}
		if (defaultPrevented) {
			setColumnsDialogOpen(false);
			return;
		}
		// A render-only column (e.g. an "actions" column with no backing table
		// field) isn't known to the platform — drop it rather than PATCH a
		// field name personalize_columns can't resolve.
		const persistedFields = realFields
			? fields.filter((field) => realFields.has(field))
			: fields;
		await saveListColumns({ table, view, fields: persistedFields, instance });
		setPersonalizedFields(fields);
		setColumnsDialogOpen(false);
		void reload();
	}

	if (error) {
		return (
			<>
				<ListSrStatus text="" />
				<div className={cx("ds-list", props.className)}>
					{props.caption ? (
						<div className="ds-list__caption">
							<span className="ds-list__caption-text">{props.caption}</span>
						</div>
					) : null}
					{errorSuppressed ? null : (
						<div className="ds-list__error">
							{/* `level="negative"` carries its own role="alert". The raw
							    failure is deliberately not rendered — resolver paths and
							    package tags are for `onError`, not for the reader. */}
							<NotificationMessage level="negative">
								{errorMessage ?? "Couldn't load this list."}
							</NotificationMessage>
						</div>
					)}
				</div>
			</>
		);
	}
	if (records === null) {
		// First load only — refetches keep the previous rows visible.
		return (
			<>
				<ListSrStatus text="Loading…" />
				<div className={cx("ds-list", props.className)} aria-busy="true">
					{props.caption ? (
						<div className="ds-list__caption">
							<span className="ds-list__caption-text">{props.caption}</span>
						</div>
					) : null}
					<ListSkeleton
						columns={effectiveColumns?.length || 4}
						rows={Math.min(pageSize, 10)}
					/>
				</div>
			</>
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
	const pagination: PaginationState | undefined = !hidePagination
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
		<>
			<ListSrStatus text={listStatusText(records, total)} />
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
				filters={filters}
				onFilterChange={handleFilterChange}
				typedFilterCommit="enter"
				table={table}
				onRefresh={reload}
				onEditColumns={() => setColumnsDialogOpen(true)}
				{...rest}
			/>
			<EditColumnsDialog
				open={columnsDialogOpen}
				onOpenChange={setColumnsDialogOpen}
				table={table}
				currentColumns={effectiveColumns ?? []}
				onSave={handleColumnsSave}
				instance={instance}
			/>
		</>
	);
}

/* ─── data mode ─── */

function DataList(props: NowListDataProps) {
	const { records, defaultGroupBy: initialGroupBy, ...rest } = props;
	// Grouping is client-side here; the header menu drives it from the prop seed.
	const [groupBy, setGroupBy] = React.useState<string | undefined>(
		initialGroupBy,
	);
	// Filtering is client-side here too — narrow the rows before they reach the
	// view (so grouping/paging see the filtered set).
	const [filters, setFilters] = React.useState<ListFilters>({});
	function handleFilterChange(field: string, filter: ListFilter | null) {
		setFilters((prev) => {
			const next = { ...prev };
			if (filter === null) delete next[field];
			else next[field] = filter;
			return next;
		});
	}
	const filtered = React.useMemo(
		() =>
			activeFilterCount(filters) === 0
				? records
				: records.filter((record) => recordMatchesFilters(record, filters)),
		[records, filters],
	);
	return (
		<>
			<ListSrStatus text={listStatusText(filtered, undefined)} />
			<ListView
				records={filtered}
				defaultGroupBy={groupBy}
				onGroupByChange={setGroupBy}
				filters={filters}
				onFilterChange={handleFilterChange}
				{...rest}
			/>
		</>
	);
}

const SKELETON_WIDTHS = ["8rem", "12rem", "6rem", "10rem"];

function ListSkeleton({ columns, rows }: { columns: number; rows: number }) {
	const cells = Array(columns)
		.fill(0)
		.map((_, i) => i);
	return (
		<div className="ds-list__scroll">
			<table className="ds-list__table" aria-hidden="true">
				<thead className="ds-list__head">
					<tr>
						{cells.map((i) => (
							<th key={i} className="ds-list__th">
								<Skeleton width="6rem" />
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{Array(rows)
						.fill(0)
						.map((_, r) => (
							<tr key={r} className="ds-list__row">
								{cells.map((i) => (
									<td key={i} className="ds-list__cell">
										<Skeleton
											width={SKELETON_WIDTHS[i % SKELETON_WIDTHS.length]}
										/>
									</td>
								))}
							</tr>
						))}
				</tbody>
			</table>
		</div>
	);
}

/**
 * Announces load/empty/count changes. A screen reader only reads a change out
 * if the changed text was already on the page inside a live region, so this
 * node is rendered by `GlideBackedList`/`DataList` — above the loading branch —
 * rather than by `ListView`, which unmounts when the list is still loading. One
 * instance per list: two live regions would announce everything twice.
 */
function ListSrStatus({ text }: { text: string }) {
	return (
		<div className="ds-list__sr-status" aria-live="polite" aria-atomic="true">
			{text}
		</div>
	);
}

/**
 * A count, deliberately not `emptyMessage` — that text is already on screen, and
 * repeating it here would put it in the accessibility tree twice. Empty for the
 * error state, whose visible element carries `role="alert"` and announces itself.
 */
function listStatusText(
	records: ListRecord[] | null,
	total: number | undefined,
): string {
	if (records === null) return "Loading…";
	if (records.length === 0) return "0 records";
	return total != null
		? `${records.length} of ${total} records`
		: `${records.length} records`;
}

/* ─── presentation ─── */

type ListViewProps = NowListCommonProps & {
	records: ListRecord[];
	sort?: NowListSort | null;
	onSort?: (field: string) => void;
	pagination?: PaginationState;
	loading?: boolean;
	/**
	 * Server-computed group buckets (table mode). When present they're rendered
	 * directly — their `count` is the true total across all matching rows. Takes
	 * precedence over client-side grouping by `defaultGroupBy`.
	 */
	groups?: ListGroup[];
	/**
	 * Change the grouped field (or clear it with `undefined`). When provided,
	 * each column header gets a menu to group by / ungroup that column.
	 */
	onGroupByChange?: (field: string | undefined) => void;
	/** Active per-column filters, keyed by field (see `hideFilter`). */
	filters?: ListFilters;
	/**
	 * Change a column's filter (or clear it with `null`). Provided by the mode
	 * components; the filter row calls it as the user edits.
	 */
	onFilterChange?: (field: string, filter: ListFilter | null) => void;
	/**
	 * When typed filter text applies: on each change, or only on Enter. Table
	 * mode passes `"enter"` (each apply is a server query, as on the platform);
	 * data mode filters locally and keeps the default, `"change"`.
	 */
	typedFilterCommit?: TypedFilterCommit;
	/**
	 * Table mode's Glide table name, passed through so the filter row can look
	 * up choice options per column. Undefined in data mode (no table to query).
	 */
	table?: string;
	/** Re-fetch the list's data (table mode only). Adds a "Refresh" toolbar button. */
	onRefresh?: () => Promise<void>;
	/** Open the "Edit columns" dialog (table mode only). Adds an "Edit columns" toolbar button. */
	onEditColumns?: () => void;
};

/** A run of records sharing the same grouped-field value. */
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
 * Per-column header dropdown. Offers "Group by {label}", or "Ungroup by
 * {label}" when this column is the active group. Rendered only when grouping is wired up
 * (an `onGroupByChange` handler is available).
 */
function ColumnHeaderMenu({
	label,
	labelText,
	grouped,
	onGroup,
	onUngroup,
}: {
	label: React.ReactNode;
	labelText: string;
	grouped: boolean;
	onGroup: () => void;
	onUngroup: () => void;
}) {
	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				className="ds-list__th-menu"
				aria-label={`Column options for ${labelText}`}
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

/**
 * Per-cell dropdown for quick filtering on the cell's value: "Show matching"
 * applies an equality filter; "Filter out" applies a not-equal filter.
 * Replaces any existing filter on the same field.
 */
function CellActionsMenu({
	value,
	displayValue,
	labelText,
	onFilter,
}: {
	value: string;
	displayValue?: string;
	labelText: string;
	onFilter: (filter: ListFilter) => void;
}) {
	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				className="ds-list__cell-menu"
				aria-label={`Cell actions for ${labelText}`}
			>
				<DotsVerticalIcon />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end">
				<DropdownMenuItem
					onSelect={() => onFilter({ operator: "is", value, displayValue })}
				>
					Show matching
				</DropdownMenuItem>
				<DropdownMenuItem
					onSelect={() => onFilter({ operator: "isnot", value, displayValue })}
				>
					Filter out
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

/**
 * Choice options for every filterable column at once (table mode only), so
 * each column's filter row can offer a dropdown of the field's actual stored
 * values instead of a free-text box. This matters for fields whose stored
 * value differs from its display label (e.g. incident `priority` stores `1`,
 * displays "1 - Critical") — typing the label into a text filter builds a
 * query against the label, which never matches the raw stored value and
 * silently returns zero rows.
 *
 * Sourced via {@link fetchListFilterChoiceOptionsBatch}, which resolves the
 * exact table's own choice list (e.g. incident's `state` values) rather than
 * whatever table originally declared the field — a subtable can override an
 * inherited field's choices entirely (incident/problem/change_request each
 * define their own `state` workflow), and getting that wrong would show
 * options that don't match what the list actually displays.
 *
 * Fetches all `fields` in three requests (the `sys_choice` rows, the user's
 * language, and the declaring-table fallback) rather than one per column —
 * a list with a dozen filterable columns would otherwise fire a dozen-plus
 * requests just to populate filter dropdowns. Returns `{}` while loading or in
 * data mode (no `table` to query); a field missing from the map, or mapped to
 * `null`, means "no real choice list" (e.g. free text) — callers fall back to
 * a plain text input in either case. Fetched fresh per mount rather than
 * cached: choices can change over a long-lived session (new values added to
 * the table).
 */
function useChoiceFilterOptionsBatch(
	table: string | undefined,
	fields: string[],
): Record<string, ChoiceDataOption[] | null> {
	const instance = useInstanceOptions();
	const fieldsKey = fields.join(",");
	const [optionsByField, setOptionsByField] = React.useState<
		Record<string, ChoiceDataOption[] | null>
	>({});
	React.useEffect(() => {
		setOptionsByField({});
		if (!table || !fieldsKey) return;
		const requestedFields = fieldsKey.split(",");
		let cancelled = false;
		fetchListFilterChoiceOptionsBatch({
			table,
			fields: requestedFields,
			instance,
		})
			.catch(() => ({}) as Record<string, ChoiceDataOption[]>)
			.then((byField) => {
				if (cancelled) return;
				const next: Record<string, ChoiceDataOption[] | null> = {};
				for (const field of requestedFields) {
					// The platform's "-- None --" placeholder represents a blank
					// value — the unary `is empty` / `is not empty` operators already
					// cover that, so only real values make the dropdown meaningful.
					const real = (byField[field] ?? []).filter((c) => c.value !== "");
					next[field] = real.length > 0 ? real : null;
				}
				setOptionsByField(next);
			});
		return () => {
			cancelled = true;
		};
	}, [table, fieldsKey, instance]);
	return optionsByField;
}

/**
 * Multi-select value control for a choice-backed filter column (see
 * `useChoiceFilterOptionsBatch`). Comparing a choice field against one value with
 * an operator ("is", "contains", …) doesn't map to how people actually want
 * to filter it — they want a set of the values they care about. This renders
 * that set as a checklist (+ select all / select none) instead of an operator
 * and text box; the filter always applies as "value is one of the checked
 * options" (the `in` operator — see `ColumnFilter`).
 */
function ChoiceMultiSelectFilter({
	label,
	options,
	selected,
	onChange,
}: {
	label: string;
	options: ChoiceDataOption[];
	selected: string[];
	onChange: (values: string[]) => void;
}) {
	const toggle = (value: string) => {
		onChange(
			selected.includes(value)
				? selected.filter((v) => v !== value)
				: [...selected, value],
		);
	};
	const summary =
		selected.length === 0
			? "Value"
			: selected.length === 1
				? (options.find((o) => o.value === selected[0])?.label ?? selected[0])
				: `${selected.length} selected`;

	return (
		<Popover>
			<PopoverTrigger asChild>
				<button
					type="button"
					className="ds-select-trigger ds-list__filter-select"
					aria-label={`Filter value for ${label}`}
					data-placeholder={selected.length === 0 ? "" : undefined}
				>
					<span className="ds-list__filter-select-summary">{summary}</span>
					<ChevronDownIcon
						className="ds-select-trigger__icon"
						aria-hidden="true"
					/>
				</button>
			</PopoverTrigger>
			<PopoverContent
				className="ds-list__filter-multiselect"
				align="start"
				hideArrow
			>
				<div className="ds-list__filter-multiselect-actions">
					<button
						type="button"
						onClick={() => onChange(options.map((o) => o.value))}
					>
						Select all
					</button>
					<button type="button" onClick={() => onChange([])}>
						Select none
					</button>
				</div>
				<div className="ds-list__filter-multiselect-options">
					{options.map((choice) => (
						<Checkbox
							key={choice.value}
							label={choice.label}
							checked={selected.includes(choice.value)}
							onCheckedChange={() => toggle(choice.value)}
						/>
					))}
				</div>
			</PopoverContent>
		</Popover>
	);
}

/**
 * One column's cell in the filter row: an operator picker plus a value input,
 * and — once the filter is applied — a remove button. Unary operators (`is
 * empty` / `is not empty`) drop the value input. Editing calls `onChange` with
 * the new filter, or `null` to clear it.
 *
 * The text box keeps a local draft. With `typedCommit` `"change"` (data mode,
 * where filtering is local) each edit commits to `onChange`. With `"enter"`
 * (table mode, where each commit is a server query) the draft commits on
 * Enter, as the platform's column search does. A date picked from the
 * browser's date picker commits at once, and a typed date also commits when
 * focus leaves its date fields. An operator change and remove commit at once
 * in both.
 *
 * When the column resolved real choice options (see
 * `useChoiceFilterOptionsBatch`), the operator picker disappears — comparing
 * a choice value with "is"/"contains"/etc. doesn't map to how people filter a
 * fixed set of values — and the value control becomes a multi-select
 * checklist (`ChoiceMultiSelectFilter`); the filter always applies as `in`
 * (value is one of the checked options).
 *
 * Otherwise the column's `internalType` picks the operators, as on the
 * platform (see `getListFilterOperatorsForType`). `FilterValue` renders the
 * value control for the operator and column type.
 */
function ColumnFilter({
	label,
	filter,
	typedCommit = "change",
	onChange,
	choiceOptions,
	internalType,
	queryField,
	referenceLookup,
}: {
	label: string;
	filter: ListFilter | undefined;
	typedCommit?: TypedFilterCommit;
	onChange: (filter: ListFilter | null) => void;
	/** The target a reference column's picker searches, or `undefined` for the text box. */
	referenceLookup?: ReferenceLookupTarget;
	/** Resolved choice options for this column (see `useChoiceFilterOptionsBatch`), or `null` for a plain text filter. */
	choiceOptions: ChoiceDataOption[] | null;
	/** The column's storage type, which picks the operators and value control. */
	internalType?: string;
	/** The field a value filter's server-side clause tests (see `ListFilter.queryField`). */
	queryField?: string;
}) {
	const isChoice = choiceOptions != null;
	const operator = isChoice
		? "in"
		: (filter?.operator ?? getDefaultListFilterOperatorForType(internalType));
	const operators = withAppliedOperator(
		getListFilterOperatorsForType(internalType),
		operator,
	);
	const committedValue = filter?.value ?? "";
	const awaitsOperator =
		!isChoice &&
		filter === undefined &&
		getListFilterOperator(operator)?.unary === true;
	const unary =
		!isChoice &&
		!awaitsOperator &&
		getListFilterOperator(operator)?.unary === true;
	const valueControl = unary
		? null
		: filterValueControl(operator, internalType, referenceLookup);

	const [draft, setDraft] = React.useState(committedValue);
	const [draftFilter, setDraftFilter] = React.useState(filter);
	if (filter !== draftFilter) {
		setDraftFilter(filter);
		setDraft(committedValue);
	}
	const hasValue = (value: string) =>
		(operator === "between" ? value.replaceAll(",", "") : value).trim() !== "";
	const active = unary || hasValue(draft) || hasValue(committedValue);

	const usesQueryField = (nextOperator: ListFilterOperator) =>
		queryField !== undefined &&
		!isChoice &&
		!getListFilterOperator(nextOperator)?.unary &&
		filterValueControl(nextOperator, internalType, referenceLookup) !==
			REFERENCE_VALUE;
	const toFilter = (
		nextOperator: ListFilterOperator,
		value: string,
		displayValue = value === committedValue ? filter?.displayValue : undefined,
	): ListFilter => ({
		operator: nextOperator,
		value,
		...(usesQueryField(nextOperator) ? { queryField } : {}),
		...(displayValue ? { displayValue } : {}),
	});
	const typeValue = (next: string) => {
		setDraft(next);
		if (typedCommit === "change") onChange(toFilter(operator, next));
	};
	const submitDraft = () => {
		if (draft !== committedValue) onChange(toFilter(operator, draft));
	};
	const commitNow = (next: string, nextLabel?: string) => {
		setDraft(next);
		onChange(toFilter(operator, next, nextLabel));
	};
	const draftIsRawReference =
		filter?.queryField === undefined &&
		committedValue !== "" &&
		draft === committedValue;
	const changeOperator = (next: ListFilterOperator) => {
		const nextControl = getListFilterOperator(next)?.unary
			? undefined
			: filterValueControl(next, internalType, referenceLookup);
		const dropsValue =
			nextControl === undefined ||
			nextControl !== valueControl ||
			(usesQueryField(next) && draftIsRawReference);
		const nextValue = dropsValue
			? ""
			: (nextControl?.carry?.(draft, next) ?? draft);
		setDraft(nextValue);
		onChange(toFilter(next, nextValue));
	};
	const remove = () => {
		setDraft("");
		onChange(null);
	};

	return (
		<div className="ds-list__filter">
			{isChoice ? null : (
				<div className="ds-list__filter-op">
					<span className="ds-list__filter-op-label">Operator</span>
					<Select
						value={awaitsOperator ? "" : operator}
						onValueChange={(v) => changeOperator(v as ListFilterOperator)}
					>
						<SelectTrigger
							className="ds-list__filter-op-trigger"
							aria-label={`Filter operator for ${label}`}
						>
							<SelectValue placeholder="Choose operator" />
						</SelectTrigger>
						<SelectContent className="ds-list__filter-op-content">
							{operators.map((op) => (
								<SelectItem key={op.value} value={op.value}>
									{op.label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
			)}
			<div className="ds-list__filter-control">
				<FilterValue
					label={label}
					operator={operator}
					internalType={internalType}
					referenceLookup={referenceLookup}
					choiceOptions={choiceOptions}
					value={draft}
					valueLabel={
						draft === committedValue ? filter?.displayValue : undefined
					}
					onCommit={commitNow}
					onType={typeValue}
					onSubmit={submitDraft}
				/>
				{active ? (
					<ListActionButton
						label={`Clear ${label} filter`}
						icon={<TrashIcon />}
						className="ds-list__filter-remove"
						onClick={remove}
					/>
				) : (
					<RemoveButtonSlot />
				)}
			</div>
		</div>
	);
}

/** The type's menu, plus the applied operator at the end when the menu lacks it, as on the platform. */
function withAppliedOperator(
	menu: ListFilterOperatorDef[],
	applied: ListFilterOperator,
): ListFilterOperatorDef[] {
	const appliedDef = getListFilterOperator(applied);
	if (!appliedDef || menu.some((op) => op.value === applied)) return menu;
	return [...menu, appliedDef];
}

/** Keeps a remove button's space while there is nothing to remove, so the column doesn't resize when the button appears. */
function RemoveButtonSlot() {
	return <span className="ds-list__filter-remove-slot" aria-hidden="true" />;
}

/* ─── filter value controls ─── */

/**
 * A column filter's value control, by what the filter needs: the checklist for
 * a column with choice options, nothing for a unary operator, the control
 * `filterValueControl` picks for the operator and column type, else a text box.
 */
function FilterValue({
	label,
	operator,
	internalType,
	referenceLookup,
	choiceOptions,
	value,
	valueLabel,
	onCommit,
	onType,
	onSubmit,
}: {
	label: string;
	operator: ListFilterOperator;
	internalType?: string;
	referenceLookup?: ReferenceLookupTarget;
	choiceOptions: ChoiceDataOption[] | null;
	value: string;
	valueLabel?: string;
	/** Commit a discrete pick at once. */
	onCommit: (value: string, label?: string) => void;
	/** Update the typed text. */
	onType: (value: string) => void;
	/** Commit the typed text. */
	onSubmit: () => void;
}) {
	if (choiceOptions) {
		return (
			<ChoiceMultiSelectFilter
				label={label}
				options={choiceOptions}
				selected={value ? value.split(",").filter(Boolean) : []}
				onChange={(values) => onCommit(values.join(","))}
			/>
		);
	}
	if (getListFilterOperator(operator)?.unary) {
		return <span className="ds-list__filter-unary" aria-hidden="true" />;
	}
	const control = filterValueControl(operator, internalType, referenceLookup);
	if (control) {
		return (
			<control.Control
				label={label}
				operator={operator}
				referenceLookup={referenceLookup}
				value={value}
				valueLabel={valueLabel}
				onCommit={onCommit}
				onType={onType}
				onSubmit={onSubmit}
			/>
		);
	}
	return (
		<input
			type="text"
			className="ds-list__filter-input"
			placeholder="Value"
			value={value}
			aria-label={`Filter value for ${label}`}
			onChange={(e) => onType(e.target.value)}
			onKeyDown={(e) => {
				if (isSubmitKey(e)) {
					e.preventDefault();
					onSubmit();
				}
			}}
		/>
	);
}

/** A reference column's display field path (such as `assignment_group.name`), or `undefined` for any other column. */
function referenceQueryField(col: NowListColumn): string | undefined {
	if (col.internalType !== "reference" || !col.referenceDisplayField) {
		return undefined;
	}
	return `${col.field}.${col.referenceDisplayField}`;
}

/** Enter, except the Enter that confirms an input method's composition. */
function isSubmitKey(e: React.KeyboardEvent<HTMLInputElement>): boolean {
	return e.key === "Enter" && !e.nativeEvent.isComposing;
}

/** When a filter's typed text applies: on each change, or on Enter. */
type TypedFilterCommit = "change" | "enter";

/** What a filter value control gets. */
type FilterValueControlProps = {
	/** The column's label, for the control's accessible name. */
	label: string;
	operator: ListFilterOperator;
	/** What a reference column's picker searches. Only the reference control reads it. */
	referenceLookup?: ReferenceLookupTarget;
	/** The filter's value, in the operator's format (see `ListFilter`). */
	value: string;
	/** The text to show for `value` when it is not the text itself, such as a reference's name. */
	valueLabel?: string;
	/** Commit a discrete pick at once. */
	onCommit: (value: string, label?: string) => void;
	/** Update a typed value, which applies as the filter's `typedCommit` says. */
	onType: (value: string) => void;
	/** Commit the typed value. */
	onSubmit: () => void;
};

/** A value control that replaces the filter's text box. */
type FilterValueControl = {
	Control: (props: FilterValueControlProps) => React.ReactNode;
	/**
	 * The value to keep when the operator changes to another operator that uses
	 * this control. Omit it to keep the value as it is.
	 */
	carry?: (value: string, operator: ListFilterOperator) => string;
};

const BOOLEAN_VALUE: FilterValueControl = {
	Control: ({ label, value, onCommit }) => (
		<Select value={value} onValueChange={onCommit}>
			<SelectTrigger
				className="ds-list__filter-select"
				aria-label={`Filter value for ${label}`}
			>
				<SelectValue placeholder="Value" />
			</SelectTrigger>
			<SelectContent>
				<SelectItem value="true">true</SelectItem>
				<SelectItem value="false">false</SelectItem>
			</SelectContent>
		</Select>
	),
};

// `between` holds "from,to"; the other date operators hold one date.
function DateFilterInputs({
	label,
	operator,
	value,
	onCommit,
	onType,
	onSubmit,
}: FilterValueControlProps) {
	const range = operator === "between";
	const [from = "", to = ""] = value.split(",");
	// A date picker selection fires `input` with no keydown before it; typing fires a keydown first.
	const typing = React.useRef(false);
	const change = (next: string) => {
		if (typing.current) onType(next);
		else onCommit(next);
		typing.current = false;
	};
	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (!isSubmitKey(e)) {
			typing.current = true;
			return;
		}
		e.preventDefault();
		onSubmit();
	};
	const stopTyping = () => {
		typing.current = false;
	};
	const submitOnLeave = (e: React.FocusEvent<HTMLInputElement>) => {
		stopTyping();
		const next = e.relatedTarget;
		const staysInRange =
			next instanceof Node && e.currentTarget.parentElement?.contains(next);
		if (!staysInRange) onSubmit();
	};
	return (
		<div className="ds-list__filter-dates">
			<input
				type="date"
				className="ds-list__filter-input"
				value={from}
				aria-label={
					range ? `Filter from date for ${label}` : `Filter date for ${label}`
				}
				onChange={(e) =>
					change(range ? `${e.target.value},${to}` : e.target.value)
				}
				onKeyDown={handleKeyDown}
				onPointerDown={stopTyping}
				onBlur={submitOnLeave}
			/>
			{range ? (
				<input
					type="date"
					className="ds-list__filter-input"
					value={to}
					aria-label={`Filter to date for ${label}`}
					onChange={(e) => change(`${from},${e.target.value}`)}
					onKeyDown={handleKeyDown}
					onPointerDown={stopTyping}
					onBlur={submitOnLeave}
				/>
			) : null}
		</div>
	);
}

const DATE_VALUE: FilterValueControl = {
	Control: DateFilterInputs,
	carry: (value, operator) => {
		const [from = "", to = ""] = value.split(",");
		return operator === "between" ? `${from},${to}` : from;
	},
};

const SYS_ID_EQUALITY_OPERATORS: ReadonlySet<ListFilterOperator> = new Set([
	"is",
	"isnot",
]);

const REFERENCE_SEARCH_DEBOUNCE_MS = 250;

type ReferenceLookupTarget = {
	table: string;
	field: string;
	referenceKey: string;
};

function useReferenceFilterSearch(lookup: ReferenceLookupTarget) {
	const instance = useInstanceOptions();
	const [options, setOptions] = React.useState<ReferenceOption[]>([]);
	const [loading, setLoading] = React.useState(false);
	const [error, setError] = React.useState<string | null>(null);
	const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
	const requestId = React.useRef(0);

	React.useEffect(
		() => () => {
			if (timer.current) clearTimeout(timer.current);
			requestId.current++;
		},
		[],
	);

	const search = (chars: string) => {
		if (timer.current) clearTimeout(timer.current);
		requestId.current++;
		setOptions([]);
		setError(null);
		if (chars.trim() === "") {
			setLoading(false);
			return;
		}
		const id = requestId.current;
		setLoading(true);
		timer.current = setTimeout(() => {
			lookupReferences({
				table: lookup.table,
				field: lookup.field,
				chars,
				params: { ignoreRefQual: true, referenceKey: lookup.referenceKey },
				instance,
			})
				.then((found) => {
					if (id === requestId.current) setOptions(found);
				})
				.catch((e: unknown) => {
					if (id === requestId.current)
						setError(e instanceof Error ? e.message : String(e));
				})
				.finally(() => {
					if (id === requestId.current) setLoading(false);
				});
		}, REFERENCE_SEARCH_DEBOUNCE_MS);
	};

	return { options, loading, error, search };
}

const instanceIds = new WeakMap<object, number>();
let instanceCount = 0;

function instanceId(instance: InstanceOptions | undefined): number {
	if (!instance) return 0;
	const known = instanceIds.get(instance);
	if (known !== undefined) return known;
	instanceCount++;
	instanceIds.set(instance, instanceCount);
	return instanceCount;
}

function ReferenceFilterControl({
	label,
	referenceLookup,
	value,
	valueLabel,
	onCommit,
}: FilterValueControlProps) {
	const instance = useInstanceOptions();
	if (!referenceLookup) return null;
	const { table, field, referenceKey } = referenceLookup;
	return (
		<ReferenceFilterSearch
			key={`${instanceId(instance)}.${table}.${field}.${referenceKey}`}
			label={label}
			lookup={referenceLookup}
			value={value}
			valueLabel={valueLabel}
			onCommit={onCommit}
		/>
	);
}

function ReferenceFilterSearch({
	label,
	lookup,
	value,
	valueLabel,
	onCommit,
}: {
	label: string;
	lookup: ReferenceLookupTarget;
	value: string;
	valueLabel?: string;
	onCommit: (value: string, label?: string) => void;
}) {
	const { options, loading, error, search } = useReferenceFilterSearch(lookup);
	const [appliedValue, setAppliedValue] = React.useState(value);
	const [externalChanges, setExternalChanges] = React.useState(0);
	if (value !== appliedValue) {
		setAppliedValue(value);
		setExternalChanges((count) => count + 1);
	}
	return (
		<Typeahead
			key={externalChanges}
			className="ds-list__filter-reference"
			size="sm"
			aria-label={`Filter value for ${label}`}
			valueLabel={valueLabel || value}
			selectedValue={value}
			options={options}
			loading={loading}
			error={error}
			onSearch={search}
			onSelect={(option) => {
				setAppliedValue(option.value);
				onCommit(option.value, option.label);
			}}
			onClear={() => {
				setAppliedValue("");
				onCommit("");
			}}
		/>
	);
}

const REFERENCE_VALUE: FilterValueControl = { Control: ReferenceFilterControl };

/**
 * Value controls by column `internalType`. Each entry gets the operator and
 * returns the type's control for it, or `null` for the text box, so a type can
 * use its own control for some operators only.
 */
const FILTER_VALUE_CONTROLS_BY_TYPE: Record<
	string,
	(operator: ListFilterOperatorDef) => FilterValueControl | null
> = {
	boolean: () => BOOLEAN_VALUE,
};

/**
 * The control a filter's value needs, or `null` for the text box. A date
 * operator always takes dates, whatever the column type. A reference column
 * searches for a record under "is" and "is not" when it has somewhere to
 * search; otherwise the column type decides (see
 * `FILTER_VALUE_CONTROLS_BY_TYPE`).
 */
function filterValueControl(
	operator: ListFilterOperator,
	internalType: string | undefined,
	referenceLookup?: ReferenceLookupTarget,
): FilterValueControl | null {
	const op = getListFilterOperator(operator);
	if (!op) return null;
	if (op.date) return DATE_VALUE;
	if (internalType === "reference") {
		return referenceLookup && SYS_ID_EQUALITY_OPERATORS.has(operator)
			? REFERENCE_VALUE
			: null;
	}
	return (
		(internalType && FILTER_VALUE_CONTROLS_BY_TYPE[internalType]?.(op)) || null
	);
}

/**
 * Icon-only action button with a tooltip: Refresh, Edit columns, Show/Hide
 * filters, and Clear all filters. `label` is used as both the button's
 * `aria-label` and the tooltip's content. Requires an ancestor
 * `TooltipProvider`.
 */
function ListActionButton({
	label,
	icon,
	badge,
	pressed,
	className = "ds-list__toolbar-btn",
	onClick,
}: {
	label: string;
	icon: React.ReactNode;
	/** Extra content after the icon (e.g. the applied-filter-count badge). */
	badge?: React.ReactNode;
	/** Marks this as a toggle button — adds `aria-pressed`. */
	pressed?: boolean;
	className?: string;
	onClick: () => void;
}) {
	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<Button
					variant="bare"
					iconOnly
					className={className}
					aria-label={label}
					aria-pressed={pressed}
					onClick={onClick}
				>
					{icon}
					{badge}
				</Button>
			</TooltipTrigger>
			<TooltipContent>{label}</TooltipContent>
		</Tooltip>
	);
}

const INTERACTIVE =
	"button, a[href], input, select, textarea, [role=button], [role=menuitem]";

/**
 * Whether an event on a clickable row should open it: not when it started on
 * a control inside the row (e.g. a button in a custom cell), nor when React
 * bubbled it up from portalled content such as a cell's dialog or menu.
 */
function activatesRow(e: React.SyntheticEvent): boolean {
	const target = e.target;
	return (
		target instanceof Element &&
		e.currentTarget.contains(target) &&
		target.closest(INTERACTIVE) === null
	);
}

function ListView({
	records,
	columns,
	className,
	caption,
	onRowClick,
	emptyMessage,
	sort,
	onSort,
	pagination,
	loading,
	defaultGroupBy: groupBy,
	groups: serverGroups,
	onGroupByChange,
	hideFilter,
	keepFilterRowMounted = false,
	filters,
	onFilterChange,
	typedFilterCommit,
	typeRenderers,
	table,
	onRefresh,
	onEditColumns,
}: ListViewProps) {
	// The caption is arbitrary nodes, so the table takes its name by reference
	// rather than as an `aria-label` string.
	const captionId = React.useId();
	const cols = columns?.length ? columns : inferColumns(records);
	const clickable = typeof onRowClick === "function";
	const canSort = (col: NowListColumn) =>
		!!onSort && col.sortable !== false && !!col.field;
	const canGroup = (col: NowListColumn) =>
		!!onGroupByChange && !!col.field && col.groupable !== false;
	const filtersEnabled = !hideFilter && !!onFilterChange;
	const canFilter = (col: NowListColumn) =>
		filtersEnabled && !!col.field && col.filterable !== false;
	const canRefresh = !!onRefresh;
	const cellContext = React.useMemo<NowListCellContext>(
		() => ({ reload: onRefresh ?? (async () => {}) }),
		[onRefresh],
	);
	const canEditColumns = !!onEditColumns;
	const actionsEnabled = filtersEnabled || canRefresh || canEditColumns;

	// Choice options are only worth fetching for columns the layout has already
	// told us are choice-backed (`isChoice`, from the same list-layout response
	// that supplied `records`/`columns` — no extra request to learn it). That
	// skips the lookup entirely for columns that could never resolve one (free
	// text, dates, references, …) instead of firing a request and finding out
	// empty-handed. The survivors are still fetched together (one request, at
	// most two counting the fallback) rather than one request per column — see
	// `useChoiceFilterOptionsBatch`.
	const choiceFilterFields = filtersEnabled
		? cols
				.filter((col) => canFilter(col) && col.isChoice)
				.map((col) => col.field)
		: [];
	const choiceOptionsByField = useChoiceFilterOptionsBatch(
		table,
		choiceFilterFields,
	);

	// The filter row's visibility is a pure UI toggle (the filter values persist
	// regardless). Shown by default; the "Show/Hide filters" toolbar button
	// toggles it. With `keepFilterRowMounted` (the styled build's default), the
	// row stays mounted so CSS can animate it open/closed; while hidden it's
	// `inert` and `aria-hidden`, so it's unreachable. Without it (the unstyled
	// default, which has no CSS to hide the row), the row unmounts when hidden.
	const appliedFilterCount = activeFilterCount(filters);
	const [filtersVisible, setFiltersVisible] = React.useState(true);
	const filterRowMounted =
		filtersEnabled && (filtersVisible || keepFilterRowMounted);
	// Each onFilterChange call updates state functionally, so calling it in a
	// loop within one click is safe.
	const [filterDraftsKey, setFilterDraftsKey] = React.useState(0);
	const clearAllFilters = () => {
		for (const field of Object.keys(filters ?? {})) {
			onFilterChange?.(field, null);
		}
		setFilterDraftsKey((key) => key + 1);
	};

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
	// The filter row's leading cell hosts "Clear filters", so the gutter is
	// needed while that row is mounted. With `keepFilterRowMounted` the row stays
	// mounted while hidden (for its show/hide animation); when nothing else
	// needs the gutter, `data-gutter-collapsed` animates its width to zero
	// instead of dropping the column, which would shift every column at once.
	const hasGutter = grouped || filterRowMounted;
	const gutterCollapsed = !grouped && filterRowMounted && !filtersVisible;

	// Expand/collapse-all: when every group is collapsed, expand all; else collapse all.
	const groupKeys = groups ? groups.map((g) => g.key) : [];
	const allCollapsed =
		groupKeys.length > 0 && groupKeys.every((k) => !expandedGroups.has(k));
	const toggleAllGroups = () =>
		setExpandedGroups(allCollapsed ? new Set(groupKeys) : new Set());

	const renderRow = (record: ListRecord, rowIndex: number) => (
		<tr
			key={record.sysId ?? rowIndex}
			className="ds-list__row"
			data-clickable={clickable || undefined}
			tabIndex={clickable ? 0 : undefined}
			onClick={
				clickable
					? (e) => {
							if (activatesRow(e)) onRowClick?.(record);
						}
					: undefined
			}
			onKeyDown={
				clickable
					? (e) => {
							if (!activatesRow(e)) return;
							if (e.key === "Enter" || e.key === " ") {
								e.preventDefault();
								onRowClick?.(record);
							}
						}
					: undefined
			}
		>
			{hasGutter ? <td className="ds-list__gutter-cell" /> : null}
			{cols.map((col, i) => {
				const fv = col.field ? record.fields[col.field] : undefined;
				const cellMenu =
					canFilter(col) && fv?.value ? (
						<CellActionsMenu
							value={fv.value}
							displayValue={
								col.internalType === "reference" ? fv.displayValue : undefined
							}
							labelText={columnLabelText(col)}
							onFilter={(filter) => onFilterChange?.(col.field, filter)}
						/>
					) : null;
				const customRendered =
					!!col.render ||
					!!(col.internalType && typeRenderers?.[col.internalType]);
				return (
					<td
						key={col.field || i}
						className="ds-list__cell"
						data-align={col.align}
						// Reference fields carry a link; render them link-coloured.
						data-reference={!customRendered && fv?.link ? true : undefined}
						style={col.width != null ? { width: col.width } : undefined}
					>
						<span className="ds-list__cell-inner">
							<span className="ds-list__cell-text">
								{cellContent(record, col, cellContext, typeRenderers)}
							</span>
							{cellMenu}
						</span>
					</td>
				);
			})}
		</tr>
	);

	const isEmpty = records.length === 0;
	// The table, its caption and its headers render even with zero rows — the
	// headers say what the list holds, and the platform's own list behaves this
	// way. The empty message goes in a spanning body row.
	// A `<tr>` must hold at least one cell, so a column-less list (data mode with
	// neither rows to infer from nor explicit columns) gets no header row at all.
	const hasHeader = cols.length > 0 || hasGutter;
	// At least 1: `cols` is empty when a data-mode list has neither rows to infer
	// columns from nor explicit ones, and `colspan="0"` is invalid.
	const emptyCellSpan = Math.max(1, cols.length + (hasGutter ? 1 : 0));
	const emptyRow = (
		<tr>
			<td className="ds-list__empty-cell" colSpan={emptyCellSpan}>
				{emptyMessage ?? "No records."}
			</td>
		</tr>
	);

	return (
		<TooltipProvider delayDuration={TOOLTIP_DELAY_MS} disableHoverableContent>
			<div
				className={cx("ds-list", className)}
				data-loading={loading || undefined}
				aria-busy={loading || undefined}
			>
				{caption || actionsEnabled ? (
					<div className="ds-list__caption">
						{caption ? (
							<span className="ds-list__caption-text" id={captionId}>
								{caption}
							</span>
						) : null}
						{actionsEnabled ? (
							<div className="ds-list__toolbar">
								{canRefresh ? (
									<ListActionButton
										label="Refresh"
										icon={<ReloadIcon />}
										onClick={() => onRefresh?.()}
									/>
								) : null}
								{canEditColumns ? (
									<ListActionButton
										label="Edit columns"
										icon={<GearIcon />}
										onClick={() => onEditColumns?.()}
									/>
								) : null}
								{filtersEnabled ? (
									<ListActionButton
										label={filtersVisible ? "Hide filters" : "Show filters"}
										icon={<MixerHorizontalIcon />}
										pressed={filtersVisible}
										onClick={() => setFiltersVisible((v) => !v)}
										badge={
											appliedFilterCount > 0 ? (
												<Badge tone="accent" className="ds-list__filter-badge">
													{appliedFilterCount}
												</Badge>
											) : null
										}
									/>
								) : null}
							</div>
						) : null}
					</div>
				) : null}

				{loading ? (
					<div className="ds-list__progress" aria-hidden="true" />
				) : null}
				<div className="ds-list__scroll">
					<table
						className="ds-list__table"
						aria-labelledby={caption ? captionId : undefined}
						data-gutter-collapsed={gutterCollapsed ? "" : undefined}
					>
						{hasHeader ? (
							<thead className="ds-list__head">
								<tr>
									{hasGutter ? (
										<th scope="col" className="ds-list__th ds-list__gutter-th">
											{grouped ? (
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
											) : null}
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
															labelText={columnLabelText(col)}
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
								{filterRowMounted ? (
									<tr
										className="ds-list__filter-row"
										data-state={filtersVisible ? "open" : "closed"}
										aria-hidden={filtersVisible ? undefined : true}
										inert={!filtersVisible}
									>
										<th className="ds-list__gutter-th ds-list__filter-gutter">
											<div className="ds-list__filter-collapse">
												<div className="ds-list__filter-collapse-inner">
													{appliedFilterCount > 0 ? (
														<ListActionButton
															label="Clear all filters"
															icon={<TrashIcon />}
															className="ds-list__filter-remove"
															onClick={clearAllFilters}
														/>
													) : (
														<RemoveButtonSlot />
													)}
												</div>
											</div>
										</th>
										{cols.map((col, i) => (
											<th
												key={col.field || i}
												className="ds-list__filter-cell"
												data-align={col.align}
											>
												<div className="ds-list__filter-collapse">
													<div className="ds-list__filter-collapse-inner">
														{canFilter(col) ? (
															<ColumnFilter
																key={filterDraftsKey}
																label={columnLabelText(col)}
																filter={filters?.[col.field]}
																typedCommit={typedFilterCommit}
																onChange={(filter) =>
																	onFilterChange?.(col.field, filter)
																}
																internalType={col.internalType}
																queryField={referenceQueryField(col)}
																referenceLookup={
																	table &&
																	col.internalType === "reference" &&
																	col.referenceDisplayField
																		? {
																				table,
																				field: col.field,
																				referenceKey: col.referenceDisplayField,
																			}
																		: undefined
																}
																choiceOptions={
																	choiceOptionsByField[col.field] ?? null
																}
															/>
														) : null}
													</div>
												</div>
											</th>
										))}
									</tr>
								) : null}
							</thead>
						) : null}
						{groups && !isEmpty ? (
							// Grouped: one <tbody> per group, with a collapsible header
							// row spanning every column. `rowIndex` runs across all
							// groups so the row-key fallback index stays unique.
							(() => {
								let rowIndex = 0;
								return groups.map((group) => {
									const isCollapsed = !expandedGroups.has(group.key);
									return (
										<tbody key={group.key} className="ds-list__group">
											<tr className="ds-list__group-row">
												<td
													className="ds-list__group-cell"
													colSpan={cols.length + (hasGutter ? 1 : 0)}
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
								{isEmpty
									? emptyRow
									: records.map((record, rowIndex) =>
											renderRow(record, rowIndex),
										)}
							</tbody>
						)}
					</table>
				</div>

				{pagination ? <Pager {...pagination} /> : null}
			</div>
		</TooltipProvider>
	);
}

type ColumnListboxItem = { field: string; label: string };

type ColumnListboxProps = {
	items: ColumnListboxItem[];
	selected: ReadonlySet<string>;
	onSelectedChange: (next: ReadonlySet<string>) => void;
	/** Enter or double-click on an option. */
	onActivate?: (field: string) => void;
	/**
	 * Left/Right arrow pressed while the listbox has focus. Available's
	 * listbox transfers on `"right"`; Selected's transfers on `"left"` — each
	 * ignores the direction that doesn't apply to it.
	 */
	onArrowTransfer?: (direction: "left" | "right") => void;
	emptyMessage: string;
	"aria-label": string;
};

/** Imperative handle so a transfer can move focus into the destination listbox. */
type ColumnListboxHandle = {
	/**
	 * Give this listbox real DOM focus, mark `fields` as selected (all of
	 * them — a multi-item transfer keeps every moved item selected, not just
	 * the first), and the first as the active option.
	 */
	focusItems: (fields: string[]) => void;
};

/**
 * A multi-select listbox: click selects one, Ctrl/Cmd-click toggles one,
 * Shift-click (or Shift+Arrow) selects a range — the same model as a native
 * `<select multiple>`. Up/Down move an `aria-activedescendant` focus (DOM
 * focus stays on the listbox itself); Left/Right call `onArrowTransfer`;
 * Enter or a double-click activates an option.
 */
const ColumnListbox = React.forwardRef<ColumnListboxHandle, ColumnListboxProps>(
	function ColumnListbox(
		{
			items,
			selected,
			onSelectedChange,
			onActivate,
			onArrowTransfer,
			emptyMessage,
			"aria-label": ariaLabel,
		},
		ref,
	) {
		const baseId = React.useId();
		const boxRef = React.useRef<HTMLDivElement>(null);
		const [anchor, setAnchor] = React.useState<string | null>(null);
		// `null` until the user actually interacts with this listbox — starting
		// on item 0 would show its focus ring even while, say, the search input
		// holds real keyboard focus.
		const [focused, setFocused] = React.useState<string | null>(null);
		const [hasFocus, setHasFocus] = React.useState(false);
		// Keep focus on a real item as the item set changes underneath it (search,
		// a transfer to/from the other list, …) — but only once it's been set.
		React.useEffect(() => {
			if (!focused || items.some((item) => item.field === focused)) return;
			setFocused(items[0]?.field ?? null);
		}, [items, focused]);

		// Keep the active option in view as Up/Down move it past the edge of a
		// scrolled listbox.
		React.useEffect(() => {
			if (!focused) return;
			boxRef.current
				?.querySelector(`#${CSS.escape(`${baseId}-${focused}`)}`)
				?.scrollIntoView({ block: "nearest" });
		}, [focused, baseId]);

		React.useImperativeHandle(
			ref,
			() => ({
				focusItems(fields: string[]) {
					if (fields.length === 0) return;
					setFocused(fields[0]);
					setAnchor(fields[0]);
					// Select every moved item, not just the first — otherwise a
					// multi-item transfer collapses to one, and (since nothing else
					// is recorded as picked) a chained transfer right back out finds
					// nothing to move.
					onSelectedChange(new Set(fields));
					boxRef.current?.focus();
				},
			}),
			[onSelectedChange],
		);

		const indexOf = (field: string) =>
			items.findIndex((i) => i.field === field);

		function selectOnly(field: string) {
			onSelectedChange(new Set([field]));
			setAnchor(field);
		}

		function toggle(field: string) {
			const next = new Set(selected);
			if (next.has(field)) next.delete(field);
			else next.add(field);
			onSelectedChange(next);
			setAnchor(field);
		}

		function selectRange(field: string) {
			// A stale anchor (removed by search or a transfer since it was set)
			// resolves to -1 and would slice from the wrong end — fall back to a
			// single selection instead of ranging from a nonexistent item.
			const from = anchor ? indexOf(anchor) : -1;
			if (from === -1) {
				selectOnly(field);
				return;
			}
			const to = indexOf(field);
			const [lo, hi] = from <= to ? [from, to] : [to, from];
			onSelectedChange(new Set(items.slice(lo, hi + 1).map((i) => i.field)));
		}

		function handleOptionClick(e: React.MouseEvent, field: string) {
			boxRef.current?.focus();
			setFocused(field);
			if (e.shiftKey) selectRange(field);
			else if (e.metaKey || e.ctrlKey) toggle(field);
			else selectOnly(field);
		}

		function handleKeyDown(e: React.KeyboardEvent) {
			if (e.key === "ArrowDown" || e.key === "ArrowUp") {
				e.preventDefault();
				const current = focused ? indexOf(focused) : -1;
				const next =
					items[
						e.key === "ArrowDown"
							? Math.min(items.length - 1, current + 1)
							: Math.max(0, current - 1)
					];
				if (!next) return;
				setFocused(next.field);
				if (e.shiftKey) selectRange(next.field);
				else selectOnly(next.field);
			} else if (e.key === " ") {
				e.preventDefault();
				if (focused) toggle(focused);
			} else if (e.key === "Enter" && focused) {
				onActivate?.(focused);
			} else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
				e.preventDefault();
				onArrowTransfer?.(e.key === "ArrowRight" ? "right" : "left");
			}
		}

		return (
			<div
				ref={boxRef}
				className="ds-list-columns__box"
				role="listbox"
				aria-multiselectable="true"
				aria-label={ariaLabel}
				aria-activedescendant={focused ? `${baseId}-${focused}` : undefined}
				tabIndex={0}
				onKeyDown={handleKeyDown}
				onFocus={() => setHasFocus(true)}
				onBlur={() => setHasFocus(false)}
			>
				{items.map((item) => (
					<div
						key={item.field}
						id={`${baseId}-${item.field}`}
						role="option"
						aria-selected={selected.has(item.field)}
						data-focused={(hasFocus && focused === item.field) || undefined}
						className="ds-list-columns__option"
						onClick={(e) => handleOptionClick(e, item.field)}
						onDoubleClick={() => onActivate?.(item.field)}
					>
						{item.label}
					</div>
				))}
				{items.length === 0 ? (
					<div className="ds-list-columns__status">{emptyMessage}</div>
				) : null}
			</div>
		);
	},
);

/**
 * Move every `field in moving` up (or down) past its nearest neighbor still
 * visible in `visibleFields` (the fields the search box hasn't hidden, in
 * their current relative order) — in one pass, so a contiguous moving block
 * travels together. Each swap physically relocates the moving field to sit
 * next to that neighbor in `fullOrder`, not just logically past it, so any
 * hidden fields in between shift out of the way instead of staying wedged
 * between the two.
 */
function reorderVisible(
	fullOrder: string[],
	visibleFields: string[],
	moving: ReadonlySet<string>,
	direction: "up" | "down",
): string[] {
	const next = [...fullOrder];
	const visible = [...visibleFields];

	function moveNextTo(field: string, anchor: string, after: boolean) {
		next.splice(next.indexOf(field), 1);
		const anchorIndex = next.indexOf(anchor);
		next.splice(after ? anchorIndex + 1 : anchorIndex, 0, field);
	}

	if (direction === "up") {
		for (let i = 1; i < visible.length; i++) {
			if (moving.has(visible[i]) && !moving.has(visible[i - 1])) {
				moveNextTo(visible[i], visible[i - 1], false);
				[visible[i - 1], visible[i]] = [visible[i], visible[i - 1]];
			}
		}
	} else {
		for (let i = visible.length - 2; i >= 0; i--) {
			if (moving.has(visible[i]) && !moving.has(visible[i + 1])) {
				moveNextTo(visible[i], visible[i + 1], true);
				[visible[i], visible[i + 1]] = [visible[i + 1], visible[i]];
			}
		}
	}
	return next;
}

type EditColumnsDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	/** Table to list available fields for. */
	table: string;
	/** The columns currently rendered — seeds the dialog's initial picks. */
	currentColumns: NowListColumn[];
	/** Instance to fetch/save columns against — forwarded from the enclosing `NowInstanceProvider`, if any. */
	instance?: InstanceOptions;
	/**
	 * The picked fields, top-to-bottom as arranged in the dialog. `realFields`
	 * is the set of fields `fetchAvailableColumns` actually reported for the
	 * table — `null` if that fetch hasn't resolved — for telling a real column
	 * apart from a render-only one (e.g. an "actions" column) that has no
	 * server-known field to persist.
	 */
	onSave: (
		fields: string[],
		metaByField: Map<string, AvailableColumn>,
		realFields: ReadonlySet<string> | null,
	) => void | Promise<void>;
};

/**
 * "Edit columns" — an Available/Selected transfer list (every field on the
 * table, via `fetchAvailableColumns`, versus the columns currently shown),
 * with `>`/`<` to move fields between the two and `↑`/`↓` to reorder the
 * Selected list. Mirrors a classic dual-listbox column picker.
 */
function EditColumnsDialog({
	open,
	onOpenChange,
	table,
	currentColumns,
	onSave,
	instance,
}: EditColumnsDialogProps) {
	const availableBoxRef = React.useRef<ColumnListboxHandle>(null);
	const selectedBoxRef = React.useRef<ColumnListboxHandle>(null);
	const [available, setAvailable] = React.useState<AvailableColumn[] | null>(
		null,
	);
	const [loadError, setLoadError] = React.useState<string | null>(null);
	const [pickedFields, setPickedFields] = React.useState<string[]>([]);
	const [search, setSearch] = React.useState("");
	const [saving, setSaving] = React.useState(false);
	const [saveError, setSaveError] = React.useState<string | null>(null);
	const [availablePicked, setAvailablePicked] = React.useState<
		ReadonlySet<string>
	>(new Set());
	const [selectedPicked, setSelectedPicked] = React.useState<
		ReadonlySet<string>
	>(new Set());

	// `currentColumns` is a fresh array every render — key on its field list's
	// content instead of the array itself, so the reseed below only reruns
	// when the fields actually change (dialog open, or the consumer's columns
	// changing under it) rather than on every keystroke.
	const currentFieldsKey = React.useMemo(
		() => JSON.stringify(currentColumns.map((col) => col.field)),
		[currentColumns],
	);

	// Re-seed the picks and re-fetch the field list whenever the dialog opens
	// or the current fields change, so a stale pick (from a previous open, or
	// a column changed elsewhere) never lingers.
	React.useEffect(() => {
		if (!open) return;
		setPickedFields(JSON.parse(currentFieldsKey));
		setSearch("");
		setSaveError(null);
		setAvailable(null);
		setLoadError(null);
		setAvailablePicked(new Set());
		setSelectedPicked(new Set());
		let cancelled = false;
		fetchAvailableColumns({ table, instance })
			.then((cols) => {
				if (!cancelled) setAvailable(cols);
			})
			.catch((e: unknown) => {
				if (!cancelled)
					setLoadError(e instanceof Error ? e.message : String(e));
			});
		return () => {
			cancelled = true;
		};
	}, [open, table, currentFieldsKey, instance]);

	// Only the [field, label] pairs the fallback below reads — content-keyed
	// so this (and `metaByField`) don't rebuild every time `GlideBackedList`
	// re-renders for an unrelated reason (sort, filter, paging, …), since
	// `currentColumns` is a fresh array on every one of those renders even
	// when its actual fields and labels haven't changed.
	const currentColumnsLabelKey = React.useMemo(
		() =>
			JSON.stringify(
				currentColumns.map((col) => [col.field, columnLabelText(col)]),
			),
		[currentColumns],
	);

	// `available` may not know about a field that's currently shown (e.g. the
	// consumer's own `columns` prop names one the picker doesn't offer) — keep
	// it as its own entry instead of letting it silently vanish.
	const metaByField = React.useMemo(() => {
		const map = new Map<string, AvailableColumn>();
		for (const col of available ?? []) map.set(col.field, col);
		const currentFieldLabels: [string, string][] = JSON.parse(
			currentColumnsLabelKey,
		);
		for (const [field, label] of currentFieldLabels) {
			if (!map.has(field)) {
				map.set(field, { field, label, isReference: false });
			}
		}
		return map;
	}, [available, currentColumnsLabelKey]);
	const labelOf = (field: string) => metaByField.get(field)?.label ?? field;
	// Unlike `metaByField`, this doesn't carry the synthetic fallback entries
	// above — it's specifically the fields the table actually has, for telling
	// a real column apart from a render-only one when saving.
	const realFields = React.useMemo(
		() => (available ? new Set(available.map((col) => col.field)) : null),
		[available],
	);

	const pickedSet = React.useMemo(() => new Set(pickedFields), [pickedFields]);
	const needle = search.trim().toLowerCase();
	const matchesSearch = (field: string) =>
		!needle ||
		labelOf(field).toLowerCase().includes(needle) ||
		field.toLowerCase().includes(needle);
	const availableItems: ColumnListboxItem[] = Array.from(metaByField.keys())
		.filter((field) => !pickedSet.has(field))
		.filter(matchesSearch)
		.map((field) => ({ field, label: labelOf(field) }));
	const selectedItems: ColumnListboxItem[] = pickedFields
		.filter(matchesSearch)
		.map((field) => ({ field, label: labelOf(field) }));

	// `availablePicked`/`selectedPicked` can otherwise hold a field the search
	// box (or a transfer) has since hidden from the corresponding list — drop
	// it as soon as that happens, so the transfer buttons' enabled state
	// always matches what a click would actually move, instead of silently
	// moving nothing.
	const availableFields = React.useMemo(
		() => new Set(availableItems.map((item) => item.field)),
		[availableItems],
	);
	React.useEffect(() => {
		setAvailablePicked((prev) => {
			const next = new Set(
				[...prev].filter((field) => availableFields.has(field)),
			);
			return next.size === prev.size ? prev : next;
		});
	}, [availableFields]);
	const selectedFields = React.useMemo(
		() => new Set(selectedItems.map((item) => item.field)),
		[selectedItems],
	);
	React.useEffect(() => {
		setSelectedPicked((prev) => {
			const next = new Set(
				[...prev].filter((field) => selectedFields.has(field)),
			);
			return next.size === prev.size ? prev : next;
		});
	}, [selectedFields]);

	function addPicked() {
		if (availablePicked.size === 0) return;
		const toAdd = availableItems
			.map((item) => item.field)
			.filter((field) => availablePicked.has(field));
		setPickedFields((prev) => [...prev, ...toAdd]);
		setAvailablePicked(new Set());
		// Follow the moved item(s) into Selected, so keyboard use can continue
		// there without an extra Tab.
		selectedBoxRef.current?.focusItems(toAdd);
	}

	function removePicked() {
		if (selectedPicked.size === 0) return;
		const toRemove = pickedFields.filter((field) => selectedPicked.has(field));
		setPickedFields((prev) =>
			prev.filter((field) => !selectedPicked.has(field)),
		);
		setSelectedPicked(new Set());
		availableBoxRef.current?.focusItems(toRemove);
	}

	// Up/down consider only the *visible* order — a hidden field isn't a
	// neighbor a visible one can usefully swap past, so both the enabled
	// check and the move itself skip it. A lone visible pick therefore has
	// nothing to move past, same as a lone pick overall.
	const visibleSelectedFields = selectedItems.map((item) => item.field);
	const canMoveUp = visibleSelectedFields.some(
		(field, i) =>
			i > 0 &&
			selectedPicked.has(field) &&
			!selectedPicked.has(visibleSelectedFields[i - 1]),
	);
	const canMoveDown = visibleSelectedFields.some(
		(field, i) =>
			i < visibleSelectedFields.length - 1 &&
			selectedPicked.has(field) &&
			!selectedPicked.has(visibleSelectedFields[i + 1]),
	);

	async function handleSave() {
		setSaving(true);
		setSaveError(null);
		try {
			await onSave(pickedFields, metaByField, realFields);
		} catch (e) {
			setSaveError(e instanceof Error ? e.message : String(e));
		} finally {
			setSaving(false);
		}
	}

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="ds-list-columns">
				<DialogTitle>Edit columns</DialogTitle>
				<DialogDescription>
					Choose which fields show as columns, and in what order.
				</DialogDescription>
				<div className="ds-list-columns__search">
					<Input
						className={cx(search && "ds-list-columns__search-input--clearable")}
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						placeholder="Find a column"
						aria-label="Find a column"
					/>
					{search ? (
						<Button
							type="button"
							variant="bare"
							size="sm"
							iconOnly
							className="ds-list-columns__search-clear"
							aria-label="Clear search"
							// Avoid blurring the input before the click handler runs.
							onMouseDown={(e) => e.preventDefault()}
							onClick={() => setSearch("")}
						>
							<Cross2Icon />
						</Button>
					) : null}
				</div>
				<div className="ds-list-columns__panels">
					<div className="ds-list-columns__panel">
						<span className="ds-list-columns__panel-label">Available</span>
						{loadError ? (
							<div className="ds-list-columns__status ds-list-columns__status--error">
								Couldn't load the field list: {loadError}
							</div>
						) : available === null ? (
							<div className="ds-list-columns__status">Loading fields…</div>
						) : (
							<ColumnListbox
								ref={availableBoxRef}
								items={availableItems}
								selected={availablePicked}
								onSelectedChange={setAvailablePicked}
								onActivate={(field) => {
									setPickedFields((prev) => [...prev, field]);
									setAvailablePicked(new Set());
									selectedBoxRef.current?.focusItems([field]);
								}}
								onArrowTransfer={(direction) => {
									if (direction === "right") addPicked();
								}}
								emptyMessage="No matching columns."
								aria-label="Available columns"
							/>
						)}
					</div>
					<div className="ds-list-columns__transfer">
						<Button
							type="button"
							iconOnly
							aria-label="Add to selected columns"
							disabled={availablePicked.size === 0}
							onClick={addPicked}
						>
							<ChevronRightIcon />
						</Button>
						<Button
							type="button"
							iconOnly
							aria-label="Remove from selected columns"
							disabled={selectedPicked.size === 0}
							onClick={removePicked}
						>
							<ChevronLeftIcon />
						</Button>
					</div>
					<div className="ds-list-columns__panel">
						<span className="ds-list-columns__panel-label">Selected</span>
						<ColumnListbox
							ref={selectedBoxRef}
							items={selectedItems}
							selected={selectedPicked}
							onSelectedChange={setSelectedPicked}
							onActivate={(field) => {
								setPickedFields((prev) => prev.filter((f) => f !== field));
								setSelectedPicked(new Set());
								availableBoxRef.current?.focusItems([field]);
							}}
							onArrowTransfer={(direction) => {
								if (direction === "left") removePicked();
							}}
							emptyMessage={
								needle && pickedFields.length > 0
									? "No matching columns."
									: "No columns selected."
							}
							aria-label="Selected columns"
						/>
					</div>
					<div className="ds-list-columns__transfer">
						<Button
							type="button"
							iconOnly
							aria-label="Move up"
							disabled={!canMoveUp}
							onClick={() =>
								setPickedFields((prev) =>
									reorderVisible(
										prev,
										visibleSelectedFields,
										selectedPicked,
										"up",
									),
								)
							}
						>
							<ChevronUpIcon />
						</Button>
						<Button
							type="button"
							iconOnly
							aria-label="Move down"
							disabled={!canMoveDown}
							onClick={() =>
								setPickedFields((prev) =>
									reorderVisible(
										prev,
										visibleSelectedFields,
										selectedPicked,
										"down",
									),
								)
							}
						>
							<ChevronDownIcon />
						</Button>
					</div>
				</div>
				{saveError ? (
					<div className="ds-list-columns__status ds-list-columns__status--error">
						Couldn't save columns: {saveError}
					</div>
				) : null}
				<DialogFooter>
					<Button
						type="button"
						variant="secondary"
						onClick={() => onOpenChange(false)}
					>
						Cancel
					</Button>
					<Button
						type="button"
						onClick={handleSave}
						disabled={saving || pickedFields.length === 0}
					>
						{saving ? "Saving…" : "Save"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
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

	// With nothing to page through, the page buttons and the size selector do
	// nothing — and on an otherwise-empty list the size selector is the only form
	// control present, which misrepresents what the user can do. The count text
	// stays, since "Showing 0-0 of 0" is the useful part. Controls return once the
	// user has paged past the end, which is the one empty page they must navigate
	// off.
	const navigable = offset > 0 || (total ?? count) > 0;

	return (
		<div className="ds-list__footer">
			<span className="ds-list__count">
				Showing {from}-{to}
				{total != null ? ` of ${total}${grouped ? " groups" : ""}` : ""}
			</span>

			{navigable ? (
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
			) : null}

			{navigable ? (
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
						<SelectContent className="ds-list__pagesize-content">
							{sizes.map((size) => (
								<SelectItem key={size} value={String(size)}>
									{size}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
					<span>{grouped ? "rows per group" : "rows per page"}</span>
				</div>
			) : null}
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

function cellContent(
	record: ListRecord,
	col: NowListColumn,
	list: NowListCellContext,
	typeRenderers?: Record<
		string,
		(
			record: ListRecord,
			col: NowListColumn,
			list: NowListCellContext,
		) => React.ReactNode
	>,
): React.ReactNode {
	// Column config wins when both a column-level and a type-level renderer
	// apply to the same column — more specific wins.
	if (col.render) return col.render(record, list);
	const typeRenderer = col.internalType && typeRenderers?.[col.internalType];
	if (typeRenderer) return typeRenderer(record, col, list);
	const fv = record.fields[col.field];
	if (!fv) return "";
	return col.raw ? fv.value : fv.displayValue || fv.value;
}

/** A string label for a column, for accessible names (falls back to the field). */
function columnLabelText(col: NowListColumn): string {
	return typeof col.label === "string" && col.label ? col.label : col.field;
}

/** Infer columns from the first row's fields when none were supplied (sys_id hidden). */
function inferColumns(records: ListRecord[]): NowListColumn[] {
	const first = records[0];
	if (!first) return [];
	return Object.keys(first.fields)
		.filter((field) => field !== "sys_id")
		.map((field) => ({ field }));
}
