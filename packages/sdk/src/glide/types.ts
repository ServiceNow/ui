/**
 * Response shapes returned by the `nowUiForm` GraphQL operation
 * (see `queries.ts`). Loose typing on optional fields — server may omit
 * them depending on field type / permissions / view config.
 */

/** @internal Wire response shape — see {@link FormLayout} for the normalized type. */
export type GraphQLFormLayoutResponse = {
	data?: {
		GlideLayout_Query?: {
			formLayout?: FormLayout | null;
		};
		/** Sibling query: which fields are driven by data-lookup definitions. */
		GlideDataLookupQuery_Query?: {
			dataLookup?: { fields?: DataLookupField[] } | null;
		};
		/** Sibling query: platform UI actions fetched in the same round-trip. */
		GlideUIAction_Query?: {
			uiActions?: {
				formButtons?: RawUiAction[];
				formMenuItems?: RawUiAction[];
			} | null;
		};
	};
	errors?: GraphQLError[];
};

/**
 * One data-lookup definition (a row in `dl_definition`) that can set fields.
 *
 * @category Form API
 */
export type DataLookupDefinition = {
	name: string;
	sysId: string;
};

/**
 * A field that participates in data lookups: when `field` changes, each of its
 * `definitions` is evaluated server-side and may set other fields (e.g. a
 * change to `impact` runs the Priority lookup, which sets `priority`).
 *
 * @category Form API
 */
export type DataLookupField = {
	field: string;
	definitions: DataLookupDefinition[];
};

/**
 * One recomputed field returned by the data-lookup endpoint.
 *
 * @category Form API
 */
export type DataLookupResult = {
	name: string;
	value: string;
	displayValue: string;
};

/** @internal Wire error shape shared by the GraphQL response types. */
export type GraphQLError = {
	message: string;
	path?: (string | number)[];
	extensions?: Record<string, unknown>;
};

/** @category Form API */
export type FormLayout = {
	baseTable: string;
	table: string;
	sysId: string;
	isValidRecord: boolean;
	canReadRecord: boolean;
	lastErrorMessage: string;
	/** The record's serialized state — sent to data-lookup / reference calls. */
	encodedRecord: string;
	recordMetadata: { modCount: number };
	formMessages: FormMessage[];
	fieldMessages: FieldMessage[];
	sectionLayout: SectionLayout[];
	recordValues: RecordValue[];
	elementsData: ElementData[];
	/**
	 * Effective per-field UI state (mandatory / readonly / hidden) after the
	 * platform applies UI policy, data policy, and form mandatory overrides.
	 * This is distinct from the static `dictionary` attributes: a field made
	 * mandatory by a UI policy reports `dictionary.isMandatory: false` but
	 * `fieldStates[].mandatory: true`. Optional — older instances may omit it.
	 */
	fieldStates?: FieldState[];
};

/**
 * One field's effective UI state (see {@link FormLayout.fieldStates}).
 *
 * @category Form API
 */
export type FieldState = {
	name: string;
	mandatory: boolean;
	readonly: boolean;
	hidden: boolean;
};

/** @category Form API */
export type FormMessage = {
	message: string;
	/** `"info"` | `"warning"` | `"error"`. Defaults to `"info"` server-side. */
	level: string;
};

/**
 * Per-field debug output (`GlideElement.getDebug()`), keyed by field name.
 * `type` is a free-form producer string, not a severity — `setError` writes
 * `"error"`, `element.debug(msg, type)` writes whatever it's passed.
 *
 * @category Form API
 */
export type FieldMessage = {
	elementId: string;
	fieldMessages: { type: string; message: string }[];
};

/**
 * A section is a list of rows. Each row is a list of "cells", and each
 * cell has a `fields` array (1+ field names rendered in that cell).
 * The default ServiceNow form layout is usually two-column.
 *
 * @category Form API
 */
export type SectionLayout = {
	sysId: string;
	caption: string;
	captionDisplay: string;
	rows: SectionRow[];
};

/** @category Form API */
export type SectionRow = SectionCell[];

/** @category Form API */
export type SectionCell = {
	fields: string[];
};

/** @category Form API */
export type RecordValue = {
	name: string;
	value: string;
	displayValue: string;
	/** Populated for multi-valued fields (rare in the form context). */
	valuesList: { value: string; displayValue: string }[];
};

/**
 * Per-field metadata. The `dictionary` block is always present; the
 * type-specific fields (`choices`, `reference`, `maxLength`, etc.) appear
 * depending on the element's runtime type (selected via `... on` spreads
 * in the SDL).
 *
 * @category Form API
 */
export type ElementData = {
	name: string;
	dictionary: ElementDictionary;
	/** Choice and radio fields (and sometimes reference fields). */
	choices?: { value: string; displayValue: string }[];
	/** Reference target table — populated for ChoiceElementType + ReferenceElementType. */
	reference?: string;
	/** Reference display field key. */
	referenceKey?: string;
	/**
	 * Reference fields: whether this field's reference qualifier depends on
	 * another field's value (e.g. a CI filtered by the chosen company).
	 */
	dependent?: boolean;
	/** Reference fields: the controlling field name `dependent` refers to. */
	dependentOnField?: string;
	/** Multi-line / value fields. */
	maxLength?: number;
	defaultRows?: number;
};

/** @category Form API */
export type ElementDictionary = {
	/** Dictionary's `type` field — often matches `internalType` but can differ for compound types. */
	type: string;
	name: string;
	label: string;
	fieldHint: string;
	canWrite: boolean;
	canRead: boolean;
	canCreate: boolean;
	/** Authoritative type for widget dispatch (`string`, `boolean`, `integer`, `glide_date_time`, etc.). */
	internalType: string;
	isMandatory: boolean;
	sys_readonly: boolean;
	attributes: { name: string; value: string }[];
	scope: string;
	schemaTableName: string;
	maxLength: number;
	/**
	 * Controlling field this field's options depend on. For dependent choice
	 * fields it names the field whose value filters the choice list; for
	 * dependent reference fields it backs the reference qualifier. Empty when
	 * the field is independent.
	 */
	dependentField?: string;
	/** For dependent choices, the table the dependent choices are sourced from. */
	dependentTable?: string;
	/**
	 * Optional — only present on instances whose schema defines it. Omitted
	 * when querying an older instance that doesn't support the field.
	 */
	readOnlyOption?: string;
};

/* ─── record list (GlideListLayout) ─── */

/**
 * One field's value in a list row: the raw stored `value`, the human-readable
 * `displayValue`, and `link` set (truthy) for reference fields so the list can
 * style them.
 *
 * @category List API
 */
export type ListFieldValue = {
	value: string;
	displayValue: string;
	/** Set for reference cells (the referenced record's sys_id). */
	link?: string;
};

/**
 * A normalized list row: the record's `sysId` plus a map of field name →
 * {@link ListFieldValue}. Produced by {@link import('./api').fetchRecordList}.
 *
 * @category List API
 */
export type ListRecord = {
	sysId: string;
	fields: Record<string, ListFieldValue>;
	/** Record's table (GraphQL `className`). */
	className?: string;
	/** Record's display value (its display field). */
	displayValue?: string;
};

/**
 * Normalized column metadata from the list layout (`allColumns`).
 *
 * @category List API
 */
export type ListColumn = {
	/** Field name (key into {@link ListRecord.fields}). */
	name: string;
	/** Human label. */
	label: string;
	/** Glide internal type (`string`, `integer`, `reference`, `glide_date_time`, …). */
	internalType: string;
	/** Target table when this column is a reference, else undefined. */
	referenceTable?: string;
	/** Display field of the target table (such as `name`) when this column is a reference, else undefined. */
	referenceDisplayField?: string;
	/** Whether the platform allows sorting on this column. */
	sortable: boolean;
	/** Whether the platform allows grouping by this column. */
	groupable?: boolean;
	/** Whether the platform resolves this column against a `sys_choice` list. */
	isChoice?: boolean;
};

/* ─── GlideListLayout GraphQL response shapes ─── */

/** @internal Wire response shape — see {@link ListRecord}/{@link ListGroup} for the normalized types. */
export type GraphQLRecordListResponse = {
	data?: {
		GlideListLayout_Query?: {
			getListLayout?: RecordListLayout | null;
		} | null;
	};
	errors?: GraphQLError[];
};

/* ─── available columns picker (fieldNameListDataRetriever) ─── */

/**
 * One field entry from the `fieldNameListDataRetriever` backend.
 *
 * @internal Wire shape — unreachable from the public barrel.
 */
export type RawFieldNameData = {
	value: string;
	displayValue?: string | null;
	isFieldReferenceType?: boolean;
	referenceDataKey?: string | null;
};

/**
 * One table's field list, as returned by `fieldNameListDataRetriever`.
 *
 * @internal Wire row shape — see {@link AvailableColumn} (from
 * {@link fetchAvailableColumns}) for the normalized type.
 */
export type FieldNameListEntry = {
	fieldNameData?: RawFieldNameData[] | null;
};

/** @internal Wire response shape for the field-name-list query. */
export type GraphQLFieldNameListResponse = {
	data?: {
		GlideLayout_Query?: {
			fieldNameListDataRetriever?: {
				fieldGlideList?: FieldNameListEntry[] | null;
			} | null;
		};
	};
	errors?: GraphQLError[];
};

/* ─── form UI actions ─── */

/**
 * One UI action on the `GlideUIAction_Query.uiActions` backend (verified
 * against a live instance). `name` is the verb, `label` the button text.
 *
 * @internal Wire shape — unreachable from the public barrel.
 */
export type RawUiAction = {
	sysId?: string;
	name?: string;
	label?: string;
	order?: number;
	type?: string;
	style?: string;
	hint?: string;
	hasClientScript?: boolean;
	clientScript?: string;
};

/**
 * One UI action on the alternate `GlideLitActions_Query.getFormActions`
 * backend. `name` is the label, `actionName` the verb.
 *
 * @internal Wire shape — unreachable from the public barrel.
 */
export type RawLitAction = {
	id?: string;
	name?: string;
	actionName?: string;
	order?: number;
	hint?: string;
	isClient?: boolean;
	variant?: string;
};

/** @internal Wire response shape — see {@link fetchFormActions}'s result for the normalized shape. */
export type GraphQLFormActionsResponse = {
	data?: {
		/** Primary backend. */
		GlideUIAction_Query?: {
			uiActions?: {
				formButtons?: RawUiAction[];
				formMenuItems?: RawUiAction[];
			} | null;
		};
		/** Fallback backend. */
		GlideLitActions_Query?: {
			getFormActions?: {
				buttons?: RawLitAction[];
				contextMenuItems?: RawLitAction[];
				relatedLinks?: RawLitAction[];
			} | null;
		};
	};
	errors?: GraphQLError[];
};

/** @internal Orphaned wire-adjacent shape — only consumed internally.*/
export type RecordListLayout = {
	tableLabel: string;
	allColumns: RecordListColumnDef[];
	/** @internal Raw wire query result — see {@link ListRecord}/{@link ListGroup} for the normalized rows. */
	layoutQuery: RecordListLayoutQuery | null;
	/** Present (and populated) only on the grouped query. */
	metadata?: RecordListMetadata | null;
};

/**
 * List-level metadata. Grouping fields are set when a `GROUPBY` was applied.
 *
 * @internal Orphaned wire-adjacent shape — only consumed internally.
 */
export type RecordListMetadata = {
	isGrouped?: boolean;
	/** The field the platform grouped by (e.g. `type`). */
	groupedColumn?: string;
	/** That field's label (e.g. `Type`). */
	groupByDisplayValue?: string;
};

/** @internal Orphaned wire-adjacent shape — only consumed internally.*/
export type RecordListColumnDef = {
	columnName: string;
	internalType: string;
	columnData: {
		label: string;
		fullLabel: string;
		internalType: string;
		isSortable: boolean;
		isGroupable: boolean;
		/**
		 * Whether the platform resolves this column against a `sys_choice` list.
		 * Not implied by `internalType` — e.g. incident's `priority` and `state`
		 * report `internalType: "integer"` but are choice-backed. Lets a choice
		 * lookup (see `fetchListFilterChoiceOptionsBatch`) be skipped entirely
		 * for columns that can never have one, instead of firing the request and
		 * finding out empty-handed.
		 */
		isChoice: boolean;
		referenceDisplayName: string;
		tableName: string;
	} | null;
};

/** @internal Wire query-result shape — see {@link ListRecord}/{@link ListGroup} for the normalized types. */
export type RecordListLayoutQuery = {
	table: string;
	/** Total matching rows (`-1` when the count was omitted). */
	count: number;
	/** Number of groups, when the query was grouped. */
	groupCount?: number;
	orderByColumn: string;
	orderByIsDescending: boolean;
	/**
	 * Ungrouped: per-record leaf rows. Grouped (a `GROUPBY` clause was applied):
	 * one {@link RecordListGroupRow} per bucket, each nesting its leaf rows.
	 */
	queryRows: (RecordListQueryRow | RecordListGroupRow)[];
};

/** @internal Wire row shape — see {@link ListRecord} for the normalized type. */
export type RecordListQueryRow = {
	className?: string;
	uniqueId?: string;
	displayValue?: string;
	rowData?: {
		columnName: string;
		columnData: {
			displayValue: string;
			value: string;
			recordClassName: string;
			referenceKeySysId: string | null;
		};
	}[];
};

/* ─── dependent choice list (nowUiChoiceData) ─── */

/** @internal Wire response shape — see {@link ChoiceDataOption} for the normalized type. */
export type GraphQLChoiceDataResponse = {
	data?: {
		GlideLayout_Query?: {
			choiceDataRetriever?: ChoiceDataRetriever | null;
		};
	};
	errors?: GraphQLError[];
};

/** @internal Wire shape nested in {@link GraphQLChoiceDataResponse}/{@link GraphQLChoiceDataBatchResponse}. */
export type ChoiceDataRetriever = {
	/** The filtered choice list for the field (and controlling value, if any). */
	choice: ChoiceDataOption[];
};

/**
 * Response shape for the batched `choiceDataRetriever` query (see
 * {@link fetchChoiceDataBatch}): one aliased `choiceDataRetriever` selection
 * per requested field, keyed by its alias (`f0`, `f1`, ...).
 *
 * @internal Wire shape.
 */
export type GraphQLChoiceDataBatchResponse = {
	data?: {
		GlideLayout_Query?: Record<string, ChoiceDataRetriever | null | undefined>;
	};
	errors?: GraphQLError[];
};

/**
 * One choice option: the stored `value` and its human-readable `label`.
 *
 * @category List API
 */
export type ChoiceDataOption = {
	value: string;
	label: string;
};

/**
 * A grouped row (the `GROUP_ROW_TYPENAME` union member). Carries the bucket's
 * value/label and its server-side total `count`, with the group's leaf records
 * under `query`. Distinguished from a leaf row by the presence of `query`.
 *
 * @internal Wire shape — see {@link ListGroup} for the normalized type.
 */
export type RecordListGroupRow = {
	/** Group label — the grouped field's display value (e.g. `Defect`). */
	displayValue?: string;
	/** Group raw value (e.g. `defect`). */
	value?: string;
	/** Grouped field name (e.g. `type`). */
	field?: string;
	/** Encoded query that filters to this group (e.g. `type=defect`). */
	aggregateQuery?: string;
	groupChoiceTable?: string;
	/** Total matching rows in this group, across all pages (not just loaded). */
	count?: number;
	/** The group's leaf records (a server page of the bucket). */
	query?: RecordListQueryRow[];
};

/**
 * A normalized group bucket. Produced by {@link import('./api').fetchRecordList}
 * when a `groupBy` is requested.
 *
 * @category List API
 */
export type ListGroup = {
	/** Raw value of the grouped field (stable key). */
	value: string;
	/** Display label for the group (the field's display value). */
	label: string;
	/** The grouped field name. */
	field: string;
	/** Server-side total for this group, across all matching rows. */
	count?: number;
	/** Encoded query that filters to this group. */
	query?: string;
	/** The records returned for this group (a server page of the bucket). */
	records: ListRecord[];
};

/* ─── reference field typeahead (snRecordReferenceConnected) ─── */

/** @internal Wire response shape — see {@link ReferenceOption} for the normalized type. */
export type GraphQLReferenceDataResponse = {
	data?: {
		GlideLayout_Query?: {
			referenceDataRetriever?: ReferenceDataRetriever | null;
		};
	};
	errors?: GraphQLError[];
};

/** @internal Wire shape nested in {@link GraphQLReferenceDataResponse}. */
export type ReferenceDataRetriever = {
	totalCount: number;
	recentCount: number;
	matchesCount: number;
	/** Recently selected records for this field. */
	referenceRecentDataList: ReferenceDataRecord[];
	/** Records matching the typed `chars`. */
	referenceDataList: ReferenceDataRecord[];
};

/** @internal Wire row shape — see {@link ReferenceOption} for the normalized type. */
export type ReferenceDataRecord = {
	sysId: string;
	/** Display value — the referenceKey field's value (e.g. user's name). */
	referenceKeyValue: string;
	/** Extra columns the platform surfaces for this reference (key/value). */
	referenceData: { key: string; value: string }[];
};
