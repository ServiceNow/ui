/**
 * HTTP client for the ServiceNow instance.
 *
 * Two operations:
 *   - `fetchFormLayout` — POST /api/now/graphql with the nowUiForm
 *     operation. Returns combined layout + metadata + record values.
 *   - `updateRecord`    — PUT /api/now/ui/glideRecord/{table}/{sys_id} for
 *     save (still REST; no GraphQL mutation in use yet).
 *
 * By default it uses `sn-http-request`, whose factory auto-injects
 * `X-UserToken` from `window.g_ck` against same-origin relative URLs — the
 * right thing inside a ServiceNow UI page.
 *
 * Every request is an instance-relative path issued through
 * {@link instanceRequest}, which resolves it against the configured base URL
 * and attaches the configured auth headers. Off-platform (a standalone SPA, a
 * dev server, a Node CLI), set those via `<NowInstanceProvider>` (React) or by
 * passing `instance` options directly to core functions — see `./config`.
 *
 * For a custom HTTP client (e.g. a `fetch` wrapper with its own cookie jar or
 * interceptors), pass `instance: { httpClient }` — the custom client still
 * receives resolved URLs and headers. See the `user-profile-cli` example for a
 * fetch-based client built from now-sdk's stored credentials.
 */

import type { ValidationFormMessage } from "../validation/engine";
import {
	type HttpMethod,
	type InstanceConfig,
	type InstanceOptions,
	type RequestOptions,
	resolveAuthHeaders,
	resolveInitialUserToken,
	resolveInstanceConfig,
	resolveInstanceUrl,
} from "./config";
import { removeQueryTerms } from "./encoded-query";
import { GlideWriteFailure, throwGlideWriteError } from "./errors";
import { buildFilterQuery, type ListFilters } from "./filters";
import { InternalColumnTypes } from "./internal-column-types";
import { readSessionMessages, SESSION_MESSAGE_HEADERS } from "./messages";
import {
	buildFormQuery,
	NOW_UI_FORM_OPERATION_NAME,
	OPTIONAL_DICTIONARY_FIELDS,
	SN_CHOICE_DATA_BATCH_OPERATION_NAME,
	SN_CHOICE_DATA_OPERATION_NAME,
	SN_CHOICE_DATA_QUERY,
	SN_DECIMAL_SEPARATOR_OPERATION_NAME,
	SN_DECIMAL_SEPARATOR_QUERY,
	SN_FIELD_NAME_LIST_OPERATION_NAME,
	SN_FIELD_NAME_LIST_QUERY,
	SN_FORM_ACTIONS_OPERATION_NAME,
	SN_FORM_ACTIONS_QUERY,
	SN_FORM_TRIGGERS_OPERATION_NAME,
	SN_FORM_TRIGGERS_QUERY,
	SN_RECORD_LIST_GROUPED_OPERATION_NAME,
	SN_RECORD_LIST_GROUPED_QUERY,
	SN_RECORD_LIST_OPERATION_NAME,
	SN_RECORD_LIST_QUERY,
	SN_REFERENCE_DATA_OPERATION_NAME,
	SN_REFERENCE_DATA_QUERY,
	SN_USER_LANGUAGE_OPERATION_NAME,
	SN_USER_LANGUAGE_QUERY,
} from "./queries";
import { isNewRecord, toRequestSysId } from "./sys-id";
import type {
	ChoiceDataOption,
	DataLookupField,
	DataLookupResult,
	FormLayout,
	GraphQLChoiceDataBatchResponse,
	GraphQLChoiceDataResponse,
	GraphQLFieldNameListResponse,
	GraphQLFormActionsResponse,
	GraphQLFormLayoutResponse,
	GraphQLRecordListResponse,
	GraphQLReferenceDataResponse,
	ListColumn,
	ListFieldValue,
	ListGroup,
	ListRecord,
	RawLitAction,
	RawUiAction,
	RecordListColumnDef,
	RecordListGroupRow,
	RecordListQueryRow,
	ReferenceDataRetriever,
} from "./types";

/**
 * What {@link SnHttpClient.request} resolves: the response, with the parsed
 * body under `data` — the shape axios and `sn-http-request` already return.
 *
 * Don't resolve the bare body. A GraphQL body is itself `{ data, errors }`, so
 * a bare body can't be told apart from a response, and reading it as one loses
 * the data or the errors. A client that resolves the bare body makes the call
 * reject with an error that says so.
 *
 * @category Glide Config
 */
export type SnHttpResponse<T = unknown> = {
	/** The parsed response body. */
	data: T;
	/** The HTTP status. Optional: nothing reads it on a resolved response. */
	status?: number;
};

/**
 * A transport for instance requests. `request` resolves an
 * {@link SnHttpResponse} for any 2xx answer and rejects otherwise.
 *
 * A fetch-based client wraps the parsed body, or a `Blob` when the options ask
 * for `responseType: "blob"`:
 *
 * ```ts
 * const httpClient: SnHttpClient = {
 *   async request(url, method, { headers, params, data, responseType }) {
 *     const target = new URL(url)
 *     for (const [k, v] of Object.entries(params ?? {})) target.searchParams.set(k, String(v))
 *     const res = await fetch(target, { method, headers: headers as HeadersInit, body: data === undefined ? undefined : JSON.stringify(data) })
 *     if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status })
 *     return { data: responseType === "blob" ? await res.blob() : await res.json(), status: res.status }
 *   },
 * }
 * ```
 *
 * @category Glide Config
 */
export type SnHttpClient = {
	request: (
		url: string,
		method: HttpMethod,
		options: SnHttpRequestOptions,
	) => Promise<SnHttpResponse>;
};

/**
 * Per-request options handed to the client.
 *
 * @category Glide Config
 */
export type SnHttpRequestOptions = {
	headers?: Record<string, unknown>;
	params?: Record<string, unknown>;
	data?: unknown;
	/** Send cookies cross-origin — `fetch`'s `credentials: 'include'`. */
	withCredentials?: boolean;
	/** A client must then resolve `data` as a `Blob`, such as `await res.blob()`. */
	responseType?: "blob";
};

type SnHttpFactoryOptions = { xsrfToken?: string; batching?: boolean };

let _defaultHttp: SnHttpClient | null = null;

/**
 * The transport for one request: the config's own client, else a lazily-created
 * default one shared across all requests that don't supply their own.
 */
async function resolveHttpClient(
	config: Readonly<InstanceConfig>,
): Promise<SnHttpClient> {
	if (config.httpClient) return config.httpClient;
	if (_defaultHttp) return _defaultHttp;
	const mod: { snHttpFactory: (opts: SnHttpFactoryOptions) => SnHttpClient } =
		await import("sn-http-request");
	_defaultHttp = mod.snHttpFactory({
		xsrfToken: await resolveInitialUserToken(config),
		batching: false,
	});
	return _defaultHttp;
}

/**
 * Issue one instance request: resolve `path` against the configured base URL,
 * attach the configured auth headers, hand it to the transport, and return the
 * response body.
 *
 * `instance` overrides the base URL, auth, and HTTP client for this request;
 * omitted, defaults apply. A header in `options` wins over the auth hooks.
 *
 * Throws when the transport resolves something other than an
 * {@link SnHttpResponse}: guessing whether a value is a response or a bare
 * body is what lost GraphQL data and errors before.
 */
async function instanceRequest(
	path: string,
	method: HttpMethod,
	options: SnHttpRequestOptions = {},
	instance?: InstanceOptions,
	// Each caller types the body it reads, so the body is left untyped here.
): Promise<any> {
	const config = resolveInstanceConfig(instance);
	const http = await resolveHttpClient(config);
	const url = resolveInstanceUrl(path, config);
	const authHeaders = await resolveAuthHeaders({ path, url, method }, config);
	const { withCredentials } = config;
	const headers = { ...authHeaders, ...options.headers };
	const response: unknown = await http.request(url, method, {
		...options,
		// Omit both keys when there's nothing to send: a client that checks for
		// the key rather than its value would read an empty `headers` or an
		// undefined `withCredentials` as a deliberate value.
		...(Object.keys(headers).length > 0 ? { headers } : {}),
		...(withCredentials === undefined ? {} : { withCredentials }),
	});
	if (!hasKey(response, "data")) throw httpContractError();
	const body = response.data;
	// A GraphQL body always has `data` or `errors`. One without either is the
	// inside of a bare body that a client resolved as if it were the response.
	if (path === GRAPHQL_PATH && !hasKey(body, "data") && !hasKey(body, "errors"))
		throw httpContractError();
	return body;
}

const GRAPHQL_PATH = "/api/now/graphql";

function hasKey<K extends string>(
	value: unknown,
	key: K,
): value is Record<K, unknown> {
	return typeof value === "object" && value !== null && key in value;
}

function httpContractError(): Error {
	return new Error(
		"[ui] httpClient.request must resolve { data: <parsed body> }, as axios and sn-http-request do, not the parsed body itself: return { data: await res.json() }.",
	);
}

/** @category Form API */
export type FetchFormDataOptions = {
	table: string;
	sysId?: string;
	view?: string;
	query?: string;
	parentTable?: string;
	parentRecordSysId?: string;
	/**
	 * Passed through as the Glide GraphQL `expandGlideVars` argument.
	 * @default true
	 */
	expandGlideVars?: boolean;
	/**
	 * Passed through as the Glide GraphQL `skipRelatedListEval` argument, which
	 * skips evaluating the form's related lists. Set `false` to evaluate them.
	 * @default true
	 */
	skipRelatedListEval?: boolean;
} & RequestOptions;

/**
 * Combined result of one form round-trip: the layout plus data-lookup fields.
 *
 * @internal Only produced by {@link fetchFormData}, itself internal — see
 * {@link loadGlideForm} for the public equivalent.
 */
export type FetchFormDataResult = {
	layout: FormLayout;
	/** Fields driven by data-lookup definitions (empty when the table has none). */
	dataLookupFields: DataLookupField[];
	/**
	 * Platform UI actions from the `uiActions` backend, fetched in the same
	 * round-trip. `null` when the instance doesn't expose that backend — callers
	 * that need actions there should fall back to {@link fetchFormActions} (which
	 * also tries the Lit `getFormActions` shape).
	 */
	actions: FormActionsResult | null;
};

/**
 * One round-trip to fetch schema + record + layout, plus the data-lookup field
 * map (sibling `GlideDataLookupQuery_Query.dataLookup`). Throws on GraphQL
 * errors or when `formLayout` is missing from the response.
 *
 * @internal Lower-level than {@link loadGlideForm}, which wraps this — reach
 * for that instead unless bypassing the loader entirely.
 */
export async function fetchFormData(
	options: FetchFormDataOptions,
): Promise<FetchFormDataResult> {
	const requestVariables = {
		table: options.table,
		view: options.view ?? "default",
		// The form layout and the actions sub-query take separate sysId args, and
		// both need "-1" for a new record: an empty layout sysId loads an empty,
		// invalid form with no fields (verified live), and an empty actions sysId
		// drops create-mode actions like "Assign to me".
		layoutSysId: toRequestSysId(options.sysId),
		sysId: toRequestSysId(options.sysId),
		query: options.query ?? "",
		// Initial load has no in-progress edits, so actions evaluate against the
		// persisted record.
		encodedRecord: "",
		parentTable: options.parentTable ?? "",
		parentRecordSysId: options.parentRecordSysId ?? "",
		expandGlideVars: options.expandGlideVars ?? true,
		skipRelatedListEval: options.skipRelatedListEval ?? true,
	};

	const post = async (query: string): Promise<GraphQLFormLayoutResponse> => {
		return instanceRequest(
			GRAPHQL_PATH,
			"POST",
			{
				data: {
					operationName: NOW_UI_FORM_OPERATION_NAME,
					query,
					variables: requestVariables,
				},
			},
			options.instance,
		);
	};

	let body = await post(buildFormQuery());

	// Optional dictionary fields may not exist on older instance schemas. If
	// the server rejects them as undefined, drop just those fields and retry
	// once so the form still loads instead of failing outright.
	const undefinedOptionalFields = OPTIONAL_DICTIONARY_FIELDS.filter((field) =>
		body.errors?.some(
			(e) => e.message?.includes("FieldUndefined") && e.message.includes(field),
		),
	);
	if (undefinedOptionalFields.length) {
		body = await post(buildFormQuery(undefinedOptionalFields));
	}

	if (body.errors?.length) {
		throw new Error(
			`[ui] GraphQL error: ${body.errors.map((e) => e.message).join("; ")}`,
		);
	}

	const formLayout = body.data?.GlideLayout_Query?.formLayout;
	if (!formLayout) {
		throw new Error("[ui] GraphQL response missing formLayout");
	}
	const dataLookupFields =
		body.data?.GlideDataLookupQuery_Query?.dataLookup?.fields ?? [];
	// Actions ride along in the same round-trip. `null` (backend absent) tells
	// callers to fall back to fetchFormActions (which also tries the Lit shape).
	const ui = body.data?.GlideUIAction_Query?.uiActions;
	const actions = ui ? mapUiActionsResult(ui) : null;
	return { layout: formLayout, dataLookupFields, actions };
}

/**
 * Fetch just the form layout (schema + record + metadata). Thin wrapper over
 * {@link fetchFormData} for callers that don't need the data-lookup field map.
 *
 * @internal Lower-level than {@link loadGlideForm} — reach for that instead
 * unless bypassing the loader entirely.
 */
export async function fetchFormLayout(
	options: FetchFormDataOptions,
): Promise<FormLayout> {
	return (await fetchFormData(options)).layout;
}

/* ─── data lookup (derived field recompute) ─── */

/**
 * One field of the serialized form, as the data-lookup endpoint expects it.
 *
 * @category Form API
 */
export type SerializedFormField = {
	name: string;
	value: string;
	displayValue: string;
};

/**
 * Serialize the form's current values into the field array the data-lookup
 * endpoint expects — `[{ name, value, displayValue }]`. `displayValue` falls
 * back to the stringified value when no resolved label is known.
 *
 * @internal Wire-format helper — callers pass form state and let the fetcher
 * serialize it; this is exported for adapter authors, not the normal path.
 */
export function serializeFormFields(
	data: Record<string, unknown>,
	displayValues: Record<string, string> = {},
): SerializedFormField[] {
	return Object.entries(data).map(([name, raw]) => {
		const value = raw == null ? "" : String(raw);
		return { name, value, displayValue: displayValues[name] ?? value };
	});
}

/** @category Form API */
export type RunDataLookupOptions = {
	/** The data-lookup definition's sys_id (from {@link DataLookupField}). */
	definitionSysId: string;
	/** Table being edited (e.g. `incident`). */
	table: string;
	/** Record sys_id, or omitted/empty for a new record (sent as `-1`). */
	sysId?: string;
	/** The serialized form (see {@link serializeFormFields}). */
	fields: SerializedFormField[];
	/** The record's encoded state, from the form layout's `encodedRecord`. */
	encodedRecord?: string;
} & RequestOptions;

/**
 * Evaluate a single data-lookup definition against the current form state and
 * return the fields it recomputed (e.g. `priority` from `impact` + `urgency`).
 * POSTs to the platform's `/api/now/ui/datalookup/{sysId}` endpoint — the same
 * call the platform form makes. Returns an empty array when nothing was set.
 *
 * @category Form API
 */
export async function runDataLookup(
	options: RunDataLookupOptions,
): Promise<DataLookupResult[]> {
	const body = await instanceRequest(
		`/api/now/ui/datalookup/${encodeURIComponent(options.definitionSysId)}`,
		"POST",
		{
			params: {
				sysparm_table: options.table,
				sysparm_sys_id: toRequestSysId(options.sysId),
			},
			data: {
				fields: options.fields,
				encoded_record: options.encodedRecord ?? "",
			},
		},
		options.instance,
	);
	return (body?.result as DataLookupResult[] | undefined) ?? [];
}

/**
 * A `200` whose body still says the write failed. Some endpoints report failure
 * in the envelope rather than the status (the `executeFormAction` precedent
 * below), so a successful status is not proof the record changed. Normalizing
 * here means callers only have to handle one failure shape.
 */
function assertWriteSucceeded(body: unknown): void {
	if (typeof body !== "object" || body === null) return;
	const envelope = body as { status?: unknown; error?: unknown };
	if (envelope.status === "failure" || envelope.status === "error")
		throwGlideWriteError(body);
}

/* ─── single-record writes ─── */

/**
 * What {@link insertRecord} and {@link updateRecord} resolve.
 *
 * @category Form API
 */
export type WriteRecordResult = {
	/**
	 * The record as the server stored it, *after* before rules ran, keyed by
	 * field name. `record.sys_id` is the record's id. Empty when the instance
	 * echoes no record.
	 */
	record: { sys_id?: string } & Record<string, unknown>;
	/** What the rules that ran said, via `gs.addInfoMessage` and the like. */
	messages: ValidationFormMessage[];
};

/**
 * What {@link deleteRecord} resolves.
 *
 * @category Form API
 */
export type DeleteRecordResult = {
	/** What the rules that ran said about the delete they allowed. */
	messages: ValidationFormMessage[];
};

/** Read a write response's echoed record and the messages the rules pushed. */
function toWriteRecordResult(body: unknown): WriteRecordResult {
	const result = (body as { result?: unknown } | undefined)?.result;
	return {
		record:
			typeof result === "object" && result !== null ? recordOf(result) : {},
		messages: readSessionMessages(body),
	};
}

/**
 * How the server should read the values of a write.
 *
 * @category Form API
 */
export type WriteFormatOptions = {
	/**
	 * Read date-times in the user's time zone, as {@link loadGlideForm} returns them, rather than UTC, and send numbers with the user's decimal separator.
	 *
	 * @default false
	 */
	inputDisplayValue?: boolean;
};

function writeParams(options: WriteFormatOptions): {
	params?: Record<string, unknown>;
} {
	return options.inputDisplayValue
		? {
				params: {
					sysparm_input_display_value: "true",
					sysparm_display_value: "all",
				},
			}
		: {};
}

const plainNumberText = (value: number): string =>
	(value === 0 ? 0 : value).toLocaleString("en-US", {
		useGrouping: false,
		maximumSignificantDigits: 21,
	});

const isFiniteNumber = (value: unknown): value is number =>
	typeof value === "number" && Number.isFinite(value);

const hasFraction = (value: unknown): boolean =>
	isFiniteNumber(value) && plainNumberText(value).includes(".");

function numbersAsText(
	payload: Record<string, unknown>,
	decimalSeparator = ".",
): Record<string, unknown> {
	return Object.fromEntries(
		Object.entries(payload).map(([name, value]) => [
			name,
			isFiniteNumber(value)
				? plainNumberText(value).replace(".", decimalSeparator)
				: value,
		]),
	);
}

async function fetchDecimalSeparator(
	instance?: InstanceOptions,
): Promise<string> {
	const body = await instanceRequest(
		GRAPHQL_PATH,
		"POST",
		{
			data: {
				operationName: SN_DECIMAL_SEPARATOR_OPERATION_NAME,
				query: SN_DECIMAL_SEPARATOR_QUERY,
			},
		},
		instance,
	);
	const errors: { message?: string }[] = body?.errors ?? [];
	const failures = errors.filter((e) => !e.message?.includes("FieldUndefined"));
	if (failures.length) {
		throw new Error(
			`[ui] GraphQL error: ${failures.map((e) => e.message).join("; ")}`,
		);
	}
	const separator: unknown =
		body?.data?.GlideClientScriptingEnvironment_Query
			?.ClientScriptingEnvironment_Globals?.g_decimal_separator;
	if (typeof separator === "string" && separator !== "") return separator;
	if (errors.length) return ".";
	throw new Error("[ui] The instance returned no decimal separator.");
}

// The server misreads JSON numbers (`10000000.5` as 1) and, for display values, `1.5` as 15 in German.
async function toWireValues(
	payload: Record<string, unknown>,
	options: WriteFormatOptions & RequestOptions,
): Promise<Record<string, unknown>> {
	const needsSeparator =
		options.inputDisplayValue && Object.values(payload).some(hasFraction);
	return numbersAsText(
		payload,
		needsSeparator ? await fetchDecimalSeparator(options.instance) : ".",
	);
}

/** @category Form API */
export type UpdateRecordOptions = {
	table: string;
	sysId: string;
	payload: Record<string, unknown>;
} & WriteFormatOptions &
	RequestOptions;

/**
 * Update a record. Still uses the REST GlideRecord endpoint — we'll
 * migrate to a GraphQL mutation in a later PR when we have a sample.
 *
 * A rule that aborts the write surfaces as a
 * {@link import('./errors').GlideWriteFailure}: `message` is user-safe, and
 * `glideError.detail` keeps the server's own text.
 *
 * Resolves the record as the server stored it, *after* before rules ran, so a
 * recalculated field is reflected without a re-read, plus any message a rule
 * pushed. It does not tell you a rule discarded a value you submitted — see
 * {@link saveRecord}.
 *
 * @category Form API
 */
export async function updateRecord(
	options: UpdateRecordOptions,
): Promise<WriteRecordResult> {
	const { table, sysId, payload } = options;
	try {
		const body = await instanceRequest(
			`/api/now/ui/glideRecord/${encodeURIComponent(table)}/${encodeURIComponent(sysId)}`,
			"PUT",
			{
				data: await toWireValues(payload, options),
				headers: { ...SESSION_MESSAGE_HEADERS },
				...writeParams(options),
			},
			options.instance,
		);
		assertWriteSucceeded(body);
		return toWriteRecordResult(body);
	} catch (err) {
		throwGlideWriteError(err);
	}
}

/** @category Form API */
export type InsertRecordOptions = {
	table: string;
	payload: Record<string, unknown>;
} & WriteFormatOptions &
	RequestOptions;

/** The echoed record, with `sys_id` as a string even when echoed as an object. */
function recordOf(
	result: unknown,
): { sys_id?: string } & Record<string, unknown> {
	const record = (result ?? {}) as Record<string, unknown>;
	return record.sys_id == null
		? record
		: { ...record, sys_id: scalarOf(record.sys_id) };
}

/**
 * Insert a new record. POSTs to the REST GlideRecord collection endpoint
 * (no sys_id). A rejected insert throws a
 * {@link import('./errors').GlideWriteFailure} (see {@link updateRecord}).
 *
 * Resolves the created record (`record.sys_id` is the new id) *and* what the
 * rules that ran said — the same shape as {@link updateRecord}.
 *
 * @category Form API
 */
export async function insertRecord(
	options: InsertRecordOptions,
): Promise<WriteRecordResult> {
	const { table, payload } = options;
	try {
		const body = await instanceRequest(
			`/api/now/ui/glideRecord/${encodeURIComponent(table)}`,
			"POST",
			{
				data: await toWireValues(payload, options),
				headers: { ...SESSION_MESSAGE_HEADERS },
				...writeParams(options),
			},
			options.instance,
		);
		assertWriteSucceeded(body);
		return toWriteRecordResult(body);
	} catch (err) {
		throwGlideWriteError(err);
	}
}

/** @category Form API */
export type DeleteRecordOptions = {
	table: string;
	sysId: string;
} & RequestOptions;

/**
 * Delete a record. Uses the same REST GlideRecord endpoint as
 * {@link updateRecord}, with the DELETE verb. Resolves once the server confirms
 * the delete, with any message a rule pushed about the delete it allowed. A
 * rule that blocks the delete throws a
 * {@link import('./errors').GlideWriteFailure}, with the rule's own message on
 * `glideError.serverMessages`.
 *
 * @category Form API
 */
export async function deleteRecord(
	options: DeleteRecordOptions,
): Promise<DeleteRecordResult> {
	const { table, sysId } = options;
	try {
		const body = await instanceRequest(
			`/api/now/ui/glideRecord/${encodeURIComponent(table)}/${encodeURIComponent(sysId)}`,
			"DELETE",
			{ headers: { ...SESSION_MESSAGE_HEADERS } },
			options.instance,
		);
		assertWriteSucceeded(body);
		return { messages: readSessionMessages(body) };
	} catch (err) {
		throwGlideWriteError(err);
	}
}

/* ─── save with per-field reconciliation ─── */

/**
 * One field the server did not store as submitted.
 *
 * Detected by comparing what we sent against what the write echoed back — the
 * single-record response carries the whole record as stored, *after* before
 * business rules ran, so a rule that quietly replaced a value shows up as a
 * difference. That difference is the only signal for it: the write itself
 * answers `200`.
 *
 * @category Form API
 */
export type FieldWriteError = {
	field: string;
	/** Why the value didn't stick, phrased for a user. */
	message: string;
	/** What the server actually stored. */
	value?: string;
	/** What we submitted. */
	submitted?: string;
};

/** @category Form API */
export type SaveRecordResult = {
	/** Set when the save inserted a new record. */
	sysId?: string;
	/** `partial` = the row was written but at least one value was not kept. */
	status: "success" | "partial";
	fieldErrors: FieldWriteError[];
	/** What the server stored, for the fields that differ from what we sent. */
	serverValues: Record<string, string>;
	/**
	 * What the rules that ran said, via `gs.addInfoMessage`. Independent of
	 * `status` — a rule can narrate a save it allowed.
	 */
	serverMessages: ValidationFormMessage[];
};

/** @category Form API */
export type SaveRecordOptions = {
	table: string;
	/**
	 * The record to update. Omitted, `""` or `"-1"` inserts a new record (see
	 * {@link isNewRecord}).
	 */
	sysId?: string;
	/** The field values to write, keyed by field name. */
	payload: Record<string, unknown>;
	/**
	 * Fields to leave out of the comparison.
	 *
	 * Needed for journal fields (`work_notes`, `comments` — dictionary type
	 * `journal_input`): a journal write succeeds but the record's column reads
	 * back empty, because the text lands in `sys_journal_field` rather than the
	 * column. Comparing them would report every journal entry as discarded. Use
	 * {@link isJournalInternalType} against the field's `x-snc-internal-type` to
	 * build this list; `<NowForm>` does that from its own schema.
	 *
	 * Also the escape hatch for any other field the server stores in a different
	 * form than it was sent without the value having changed. Numeric and
	 * date/time reformatting are handled (see {@link sameValue}); a field that
	 * normalizes some other way — a date submitted in the user's display format,
	 * which can't be read without knowing that format — would still show as
	 * replaced input, and excluding it here is the fix.
	 */
	ignoreFields?: string[];
	/**
	 * The record as it was loaded, before the user touched it.
	 *
	 * A form submits every field it holds, not just the edited ones, so without
	 * this the comparison also flags values the server legitimately derives —
	 * `priority` recalculated from `impact` + `urgency`, say. The user never
	 * entered those, so reporting them as discarded input is wrong. Given a
	 * baseline, only fields whose submitted value differs from the loaded one are
	 * compared. For an insert this is the defaults the blank form loaded, which
	 * serve the same purpose.
	 */
	baseline?: Record<string, unknown>;
} & WriteFormatOptions &
	RequestOptions;

/**
 * Dictionary types whose value is stored outside the record's own column.
 *
 * @category Form API
 */
export function isJournalInternalType(
	internalType: string | undefined,
): boolean {
	return (
		typeof internalType === "string" &&
		internalType.startsWith(InternalColumnTypes.Journal)
	);
}

/**
 * Reduce a value to the scalar worth comparing.
 *
 * The write response is not uniformly stringly-typed: a reference field echoes
 * back as `{link, value}` (verified — `caller_id`, `opened_by`, `sys_domain` on
 * `incident`), so a plain `String()` yields `"[object Object]"` and every
 * reference field would read as replaced.
 */
function scalarOf(value: unknown): string {
	if (typeof value === "object" && value !== null && "value" in value)
		return String((value as { value?: unknown }).value ?? "");
	return String(value ?? "");
}

/**
 * A plain decimal number, capped at 15 digits so every match is exactly
 * representable as a double. That keeps two different all-digit sys_ids from
 * comparing equal once floats lose precision, and excludes hex ids outright.
 */
const NUMERIC_TEXT = /^-?\d{1,15}(?:\.\d+)?$/;

/**
 * A date/time in any of the shapes one arrives in: the platform's own
 * `2026-08-18 11:00:00`, `<input type="datetime-local">`'s `2026-08-18T11:00`
 * (seconds omitted when zero), and a bare `2026-08-18`.
 */
const DATE_TIME_TEXT = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2})(:\d{2})?)?$/;

/** A time with no date, which the server echoes as `1970-01-01 HH:mm:ss`. */
const BARE_TIME_TEXT = /^\d{2}:\d{2}(:\d{2})?$/;

/**
 * Reduce a date/time to the platform's format so the shapes compare equal.
 * Textual only — deliberately not parsed to an instant, since interpreting
 * either side in the wrong zone would invent a difference rather than resolve
 * one. Returns `undefined` for anything that isn't a date/time.
 *
 * @internal Used internally when comparing submitted vs. saved values.
 */
export function canonicalDateTime(text: string): string | undefined {
	const parts = DATE_TIME_TEXT.exec(text);
	if (!parts) return undefined;
	return `${parts[1]} ${parts[2] ?? "00:00"}${parts[3] ?? ":00"}`;
}

/**
 * Compare loosely: the server answers in its own canonical form, not the one it
 * was handed, and the difference is not the user's input being discarded.
 * Verified against an instance — a float column stores `1.5` for the `"1.50"` it
 * was sent, and date-times compare textually (`2026-08-18T11:00` matches
 * `2026-08-18 11:00:00`).
 */
function sameValue(
	submitted: unknown,
	stored: unknown,
	userZone = false,
): boolean {
	const sent = scalarOf(submitted);
	// A user-zone date-time or time matches only the display value, never UTC.
	if (
		userZone &&
		(DATE_TIME_TEXT.exec(sent)?.[2] || BARE_TIME_TEXT.test(sent)) &&
		typeof stored === "object" &&
		stored !== null &&
		"display_value" in stored
	)
		return sameValue(
			submitted,
			(stored as { display_value?: unknown }).display_value,
		);
	const kept = scalarOf(stored);
	if (sent === kept) return true;
	if (
		NUMERIC_TEXT.test(sent) &&
		NUMERIC_TEXT.test(kept) &&
		Number(sent) === Number(kept)
	)
		return true;
	const sentAt = canonicalDateTime(sent);
	return sentAt !== undefined && sentAt === canonicalDateTime(kept);
}

/**
 * Compare what we submitted against the record the write echoed back, and
 * report the fields the server did not store as sent.
 *
 * Shared by both save paths: insert and update answer with the same record
 * shape, so a before rule that rewrites a value is detectable on either. A
 * field the response omits is unreadable rather than unchanged, so it's
 * skipped — which also means an instance that echoes nothing reports a clean
 * save instead of an invented failure.
 */
function reconcileSubmitted(
	payload: Record<string, unknown>,
	stored: Record<string, unknown>,
	options: SaveRecordOptions,
): { fieldErrors: FieldWriteError[]; serverValues: Record<string, string> } {
	const ignored = new Set(options.ignoreFields ?? []);
	const baseline = options.baseline && numbersAsText(options.baseline);
	const fieldErrors: FieldWriteError[] = [];
	const serverValues: Record<string, string> = {};
	for (const [field, submitted] of Object.entries(numbersAsText(payload))) {
		if (ignored.has(field)) continue;
		// A field absent from the response is unreadable, not unchanged.
		if (!(field in stored)) continue;
		// Untouched by the user: any difference is the server deriving a value,
		// which is not discarded input. See `baseline`.
		if (baseline && field in baseline && sameValue(submitted, baseline[field]))
			continue;
		const value = stored[field];
		if (sameValue(submitted, value, options.inputDisplayValue)) continue;
		const storedText = scalarOf(value);
		serverValues[field] = storedText;
		fieldErrors.push({
			field,
			message: "The server saved a different value.",
			value: storedText,
			submitted: scalarOf(submitted),
		});
	}
	return { fieldErrors, serverValues };
}

/**
 * Save one record and report what the server actually kept.
 *
 * A rejected write (a rule aborting, an ACL denial) throws — see
 * {@link updateRecord}. A write that succeeded but did not keep every submitted
 * value comes back as `status: 'partial'` with the offending fields, because
 * that case is indistinguishable from a clean save by status alone and would
 * otherwise let a caller close over silently discarded edits. That holds for an
 * insert as much as an update: a before rule fires on both, and the created
 * record comes back echoed the same way.
 *
 * Values a rule set that we never submitted are deliberately not reported here:
 * they aren't errors, and a caller that wants them should re-read the record
 * (which is what the table-mode form does after every save).
 *
 * Omit `sysId` (or pass `""` or `"-1"`) to create a new record — this
 * dispatches to {@link insertRecord} internally; any other value dispatches to
 * {@link updateRecord}. Prefer this over calling either directly: it's the
 * one place that does the partial-write reconciliation above for both.
 *
 * @category Form API
 */
export async function saveRecord(
	options: SaveRecordOptions,
): Promise<SaveRecordResult> {
	const { table, sysId, payload } = options;
	if (isNewRecord(sysId)) {
		const { record: created, messages } = await insertRecord({
			table,
			payload,
			instance: options.instance,
			inputDisplayValue: options.inputDisplayValue,
		});
		const { fieldErrors, serverValues } = reconcileSubmitted(
			payload,
			created,
			options,
		);
		return {
			...(created.sys_id ? { sysId: created.sys_id } : {}),
			status: fieldErrors.length > 0 ? "partial" : "success",
			fieldErrors,
			serverValues,
			serverMessages: messages,
		};
	}

	const { record: stored, messages: serverMessages } = await updateRecord({
		table,
		sysId: sysId as string,
		payload,
		instance: options.instance,
		inputDisplayValue: options.inputDisplayValue,
	});
	// No echoed record (an instance that answers differently) leaves `stored`
	// empty: every field is then unreadable, so nothing is reported, and the
	// write didn't throw, so it reads as saved rather than an invented failure.
	const { fieldErrors, serverValues } = reconcileSubmitted(
		payload,
		stored,
		options,
	);

	return {
		status: fieldErrors.length > 0 ? "partial" : "success",
		fieldErrors,
		// Raw values only; a caller that needs labels re-reads the record.
		serverValues,
		serverMessages,
	};
}

/* ─── form UI actions (GlideLitActions) ─── */

/**
 * Visual style hint the platform attaches to a UI action.
 *
 * @category Form API
 */
export type FormActionStyle = "primary" | "destructive" | null;

/**
 * A single UI action, normalized from the GraphQL response.
 *
 * @category Form API
 */
export type FormActionRecord = {
	/** UI Action sys_id — the id to POST when executing a server action. */
	id: string;
	/** Display label. */
	name: string;
	/** Action verb (e.g. `sysverb_update_and_stay`, `resolve_incident`). */
	actionName: string;
	/** Sort order within its bucket. */
	order: number;
	/** Tooltip text. */
	hint?: string;
	/** `"primary"` / `"destructive"` / `null` (default). */
	formStyle: FormActionStyle;
};

/**
 * Server-grouped UI actions for a record.
 *
 * @category Form API
 */
export type FormActionsResult = {
	buttons: FormActionRecord[];
	links: FormActionRecord[];
	contextMenu: FormActionRecord[];
};

/** @category Form API */
export type FetchFormActionsOptions = {
	/** Table to read actions for (e.g. `incident`). */
	table: string;
	/** Record sys_id, or omitted/empty for a new record. */
	sysId?: string;
	/** Form view whose action set + ACLs apply. */
	view?: string;
	/** Encoded query, for new-record condition evaluation. */
	query?: string;
	/** The record's encoded state (from the form layout's `encodedRecord`). */
	encodedRecord?: string;
} & RequestOptions;

function normalizeStyle(style: string | undefined): FormActionStyle {
	if (style === "primary") return "primary";
	if (style === "destructive") return "destructive";
	return null;
}

/** Map a `uiActions` (primary backend) action to the normalized shape. */
function mapUiAction(a: RawUiAction): FormActionRecord {
	return {
		id: a.sysId ?? "",
		name: a.label ?? "",
		actionName: a.name ?? "",
		order: a.order ?? 0,
		hint: a.hint,
		formStyle: normalizeStyle(a.style),
	};
}

/** Map a `getFormActions` (Lit fallback backend) action to the normalized shape. */
function mapLitAction(a: RawLitAction): FormActionRecord {
	return {
		id: a.id ?? "",
		name: a.name ?? "",
		actionName: a.actionName ?? "",
		order: a.order ?? 0,
		hint: a.hint,
		formStyle: normalizeStyle(a.variant),
	};
}

const EMPTY_ACTIONS: FormActionsResult = {
	buttons: [],
	links: [],
	contextMenu: [],
};

/**
 * Map a raw `uiActions` backend result into the normalized {@link
 * FormActionsResult}. Client actions (`hasClientScript`) are dropped — this lib
 * has no client-script sandbox to run them. Shared by {@link fetchFormActions}
 * and the combined form fetch so both apply identical filtering.
 */
function mapUiActionsResult(ui: {
	formButtons?: RawUiAction[];
	formMenuItems?: RawUiAction[];
}): FormActionsResult {
	return {
		buttons: (ui.formButtons ?? [])
			.filter((a) => !a.hasClientScript)
			.map(mapUiAction),
		links: [],
		contextMenu: (ui.formMenuItems ?? [])
			.filter((a) => !a.hasClientScript)
			.map(mapUiAction),
	};
}

/**
 * Fetch the UI actions available for a record — the same condition- and
 * ACL-filtered set the platform form renders (Save, Resolve, Delete, …). Tries
 * the platform `uiActions` backend first and transparently falls back to the
 * Lit `getFormActions` shape on instances that expose that one instead.
 *
 * Returns actions grouped into `buttons` / `links` / `contextMenu`. Throws only
 * on a transport error or when *both* backends error.
 *
 * @category Form API
 */
export async function fetchFormActions(
	options: FetchFormActionsOptions,
): Promise<FormActionsResult> {
	const post = async (
		operationName: string,
		query: string,
	): Promise<GraphQLFormActionsResponse> => {
		return instanceRequest(
			GRAPHQL_PATH,
			"POST",
			{
				data: {
					operationName,
					query,
					variables: {
						table: options.table,
						view: options.view ?? "default",
						// New records must evaluate against the `-1` draft sentinel (same
						// as the execute path). An empty string yields an incomplete
						// action set — verified against a live instance: a new incident
						// returns `Save, Assign to me, Resolve` for `-1` but drops
						// `Assign to me` for `""`.
						sysId: toRequestSysId(options.sysId),
						query: options.query ?? "",
						encodedRecord: options.encodedRecord ?? "",
					},
				},
			},
			options.instance,
		);
	};

	// Primary backend (uiActions); fall back to the Lit getFormActions shape.
	let body = await post(SN_FORM_ACTIONS_OPERATION_NAME, SN_FORM_ACTIONS_QUERY);
	const ui = body.data?.GlideUIAction_Query?.uiActions;
	if (ui) {
		return mapUiActionsResult(ui);
	}

	body = await post(SN_FORM_TRIGGERS_OPERATION_NAME, SN_FORM_TRIGGERS_QUERY);
	const lit = body.data?.GlideLitActions_Query?.getFormActions;
	if (lit) {
		return {
			buttons: (lit.buttons ?? []).filter((a) => !a.isClient).map(mapLitAction),
			links: (lit.relatedLinks ?? [])
				.filter((a) => !a.isClient)
				.map(mapLitAction),
			contextMenu: (lit.contextMenuItems ?? [])
				.filter((a) => !a.isClient)
				.map(mapLitAction),
		};
	}

	// Neither backend returned data — surface any error, else empty.
	if (body.errors?.length) {
		throw new Error(
			`[ui] GraphQL error: ${body.errors.map((e) => e.message).join("; ")}`,
		);
	}
	return EMPTY_ACTIONS;
}

/**
 * Result of running a server UI action.
 *
 * @category Form API
 */
export type ExecuteFormActionResult = {
	/** What the server did with the record. */
	operation?: "insert" | "update" | "delete";
	record?: { sys_id: string; table: string };
	/** Present when the action asks the client to navigate elsewhere. */
	redirect?: {
		type?: string;
		url?: string;
		query_params?: Record<string, string>;
		type_metadata?: { sys_id?: string; table?: string; query?: string };
	};
	/** What the action script said, via `gs.addErrorMessage` and the like. */
	messages: ValidationFormMessage[];
};

/** @category Form API */
export type ExecuteFormActionOptions = {
	/** UI Action sys_id (from {@link FormActionRecord.id}). */
	actionId: string;
	/** Table the record belongs to. */
	table: string;
	/** Record sys_id, or omitted/empty for a new record (sent as `-1`). */
	sysId?: string;
	/** The serialized form (see {@link serializeFormFields}). */
	fields: SerializedFormField[];
	/** The record's encoded state, from the form layout's `encodedRecord`. */
	encodedRecord?: string;
} & RequestOptions;

/**
 * Execute a server-side UI action against the current form state. POSTs the
 * serialized record to `/api/now/ui/ui_action/{actionId}` — the same endpoint
 * the platform form uses — so the action's server script (e.g. Resolve) runs
 * with the in-progress edits applied. Returns the server's `operation`, an
 * optional redirect, and the messages the script pushed. Throws a
 * {@link import('./errors').GlideWriteFailure} when the server reports a
 * failure, with those messages on `glideError.serverMessages`.
 *
 * The platform keeps `gs.add*Message` output only in an interactive session,
 * such as a browser session that sends `X-UserToken`. With basic auth the
 * messages are always empty.
 *
 * The request body uses the `{ name, value, displayValue }` serialization (same
 * as the data-lookup endpoint) — confirmed against a live instance.
 *
 * @category Form API
 */
export async function executeFormAction(
	options: ExecuteFormActionOptions,
): Promise<ExecuteFormActionResult> {
	const body = await instanceRequest(
		`/api/now/ui/ui_action/${encodeURIComponent(options.actionId)}`,
		"POST",
		{
			params: {
				sysparm_table: options.table,
				sysparm_sys_id: toRequestSysId(options.sysId),
			},
			data: {
				encodedRecord: options.encodedRecord ?? "",
				fields: options.fields,
			},
			headers: { ...SESSION_MESSAGE_HEADERS },
		},
		options.instance,
	);
	const messages = readSessionMessages(body);
	// The endpoint wraps the outcome in a `result` envelope — verified against a
	// live instance, where BOTH success (`operation`/`record`/`redirect`) and
	// failure (`status: "failure"` + `error`) live inside `result`, e.g.
	// `{"result":{"error":{"message":"Invalid value on Update"},"status":"failure"}}`.
	// Fall back to the top level for instances that don't wrap. Reading the wrong
	// level here would let a failed action return as success and the form would
	// reload as if nothing went wrong.
	const payload = body?.result ?? body;
	if (payload?.status === "failure") {
		const message =
			payload?.error?.message ??
			(typeof payload?.error === "string" ? payload.error : "UI action failed");
		throw new GlideWriteFailure({
			kind: "unknown",
			message: `[ui] ${message}`,
			...(messages.length > 0 ? { serverMessages: messages } : {}),
			cause: body,
		});
	}
	return { ...payload, messages };
}

/* ─── record list (GlideListLayout GraphQL) ─── */

/** @category List API */
export type FetchRecordListOptions = {
	/** Table to read (e.g. `incident`). */
	table: string;
	/**
	 * Columns to fetch, in order. Becomes the `columns` arg (comma-joined).
	 * Omit to let the platform return the default list layout.
	 */
	fields?: string[];
	/** Encoded query (the `sysparm_query` string, e.g. `active=true`). */
	query?: string;
	/** Encoded fixed query the user can't remove. */
	fixedQuery?: string;
	/** Max rows to return. Defaults to 50. */
	limit?: number;
	/** Row offset for paging. Defaults to 0. */
	offset?: number;
	/** List view whose column set + ACLs apply. */
	view?: string;
	/** List context category. Defaults to `list`. */
	queryCategory?: string;
	/**
	 * Sort field for a server-side `ORDERBY` clause. It replaces any `ORDERBY`
	 * in `query`, as a header click does in the platform list. When omitted, an
	 * `ORDERBY` in `query` stays.
	 */
	orderBy?: string;
	/** Sort direction for `orderBy`. Defaults to `asc`. */
	orderDir?: "asc" | "desc";
	/**
	 * Group field for a server-side `GROUPBY{field}` clause. The
	 * server buckets every matching row by this field and returns one group per
	 * distinct value with its true total count (across all pages) plus a page of
	 * the group's records. Surfaced as {@link RecordListResult.groups}.
	 *
	 * `fetchRecordList` always drops a `GROUPBY` in `query`, because only
	 * `groupBy` selects the grouped response. To group by a field, pass it as
	 * `groupBy`.
	 */
	groupBy?: string;
	/**
	 * Per-column filters, keyed by field. Encoded via {@link buildFilterQuery}
	 * and composed into the query (before any `GROUPBY`/`ORDERBY`), so filtering
	 * runs server-side alongside sort and grouping. Blank-value filters are
	 * ignored.
	 */
	filters?: ListFilters;
} & RequestOptions;

/** @category List API */
export type RecordListResult = {
	records: ListRecord[];
	/** Total matching rows, when the platform returns a count. */
	total?: number;
	/** Column metadata from the resolved list layout. */
	columns: ListColumn[];
	/** The table's label (e.g. "Incident"). */
	tableLabel: string;
	/**
	 * The sort the platform actually applied. When no `orderBy` was
	 * requested, this is the table's configured default order — use it to
	 * reflect the initial sort in the UI.
	 */
	appliedSort?: { field: string; dir: "asc" | "desc" };
	/**
	 * Present only when `groupBy` was requested: one bucket per distinct value,
	 * each with its server-side total count. `records` is the same rows flattened
	 * in group order, so non-grouping consumers keep working unchanged.
	 */
	groups?: ListGroup[];
	/**
	 * Total number of groups across all pages (when grouped). The platform pages
	 * the groups by a fixed server-side window stepped via `offset` (the request
	 * `limit` caps rows *within* each group, not the group count), so this is the
	 * pager's total — `groups.length` is only the current page.
	 */
	groupCount?: number;
};

/**
 * Fetch a page of records via the `GlideListLayout_Query.getListLayout`
 * GraphQL backend (the same one the platform Workspace list uses). Returns
 * normalized {@link ListRecord} rows plus the column metadata and total count.
 *
 * Ordering and grouping ride in the `query` arg as sysparm `ORDERBY` and
 * `GROUPBY` clauses (server-side); `count` is the total. Same-origin,
 * `X-UserToken`-authenticated.
 *
 * @internal Lower-level than {@link loadGlideList}, which wraps this — reach
 * for that instead unless bypassing the loader entirely.
 */
export async function fetchRecordList(
	options: FetchRecordListOptions,
): Promise<RecordListResult> {
	const {
		table,
		fields,
		query,
		fixedQuery,
		limit = 50,
		offset = 0,
		view,
		queryCategory,
		orderBy,
		orderDir,
		groupBy,
		filters,
	} = options;

	// Server-side filter + sort + grouping: ServiceNow encodes all three in the
	// query string — filter conditions (see `buildFilterQuery`), `GROUPBY{field}`,
	// and `ORDERBY{field}` / `ORDERBYDESC{field}`. Ours replace the caller's.
	// Filter clauses go first (they narrow the rows the group/order then act on).
	const baseQuery =
		query &&
		removeQueryTerms(query, orderBy ? ["GROUPBY", "ORDERBY"] : ["GROUPBY"]);
	const filterClause = filters ? buildFilterQuery(filters) : "";
	const orderClause = orderBy
		? `ORDERBY${orderDir === "desc" ? "DESC" : ""}${orderBy}`
		: "";
	const groupClause = groupBy ? `GROUPBY${groupBy}` : "";
	const fullQuery = [baseQuery, filterClause, groupClause, orderClause]
		.filter(Boolean)
		.join("^");

	const body: GraphQLRecordListResponse = await instanceRequest(
		GRAPHQL_PATH,
		"POST",
		{
			data: {
				operationName: groupBy
					? SN_RECORD_LIST_GROUPED_OPERATION_NAME
					: SN_RECORD_LIST_OPERATION_NAME,
				query: groupBy ? SN_RECORD_LIST_GROUPED_QUERY : SN_RECORD_LIST_QUERY,
				variables: {
					table,
					columns: fields?.length ? fields.join(",") : null,
					query: fullQuery,
					fixedQuery: fixedQuery ?? "",
					limit,
					offset,
					view: view ?? null,
					queryCategory: queryCategory ?? "list",
				},
			},
		},
		options.instance,
	);

	if (body.errors?.length) {
		throw new Error(
			`[ui] GraphQL error: ${body.errors.map((e) => e.message).join("; ")}`,
		);
	}

	const layout = body.data?.GlideListLayout_Query?.getListLayout;
	if (!layout) {
		throw new Error("[ui] GraphQL response missing getListLayout");
	}

	const rows = layout.layoutQuery?.queryRows ?? [];
	const count = layout.layoutQuery?.count;
	const groupCount = layout.layoutQuery?.groupCount;
	const orderByColumn = layout.layoutQuery?.orderByColumn;
	const total = typeof count === "number" && count >= 0 ? count : undefined;
	const columns = (layout.allColumns ?? []).map(toListColumn);
	const appliedSort = orderByColumn
		? {
				field: orderByColumn,
				dir: (layout.layoutQuery?.orderByIsDescending ? "desc" : "asc") as
					| "asc"
					| "desc",
			}
		: undefined;

	if (groupBy) {
		// Grouped rows carry their leaf records under `query`; a leaf row carries
		// `uniqueId`. Keep only the group rows and normalize each bucket.
		const groupField = layout.metadata?.groupedColumn || groupBy;
		const groups: ListGroup[] = rows
			.filter(
				(row): row is RecordListGroupRow =>
					"query" in row && Array.isArray(row.query),
			)
			.map((group) => ({
				value: group.value ?? "",
				label: group.displayValue ?? group.value ?? "",
				field: group.field || groupField,
				count: typeof group.count === "number" ? group.count : undefined,
				query: group.aggregateQuery,
				records: (group.query ?? [])
					.filter((row) => row.uniqueId)
					.map(rowToListRecord),
			}));
		// Any top-level leaf rows the server returns outside a group bucket (e.g.
		// records with no group value) are preserved in the flat records list.
		const ungroupedLeafRows = rows
			.filter(
				(row): row is RecordListQueryRow => "uniqueId" in row && !!row.uniqueId,
			)
			.map(rowToListRecord);
		return {
			records: [...groups.flatMap((g) => g.records), ...ungroupedLeafRows],
			total,
			columns,
			tableLabel: layout.tableLabel,
			appliedSort,
			groups,
			groupCount:
				typeof groupCount === "number" && groupCount >= 0
					? groupCount
					: undefined,
		};
	}

	return {
		// Filter out grouped/aggregate rows (no sys_id) — we only render leaf records.
		records: rows
			.filter(
				(row): row is RecordListQueryRow => "uniqueId" in row && !!row.uniqueId,
			)
			.map(rowToListRecord),
		total,
		columns,
		tableLabel: layout.tableLabel,
		appliedSort,
	};
}

/** Normalize one GraphQL query row into a {@link ListRecord}. */
function rowToListRecord(row: RecordListQueryRow): ListRecord {
	const fields: Record<string, ListFieldValue> = {};
	for (const cell of row.rowData ?? []) {
		const cd = cell.columnData;
		// A reference cell points at a record of a different class than the row
		// (e.g. `created_by` on incident → sys_user). Mark it so the list styles it.
		const isReference =
			!!cd.recordClassName && cd.recordClassName !== row.className;
		fields[cell.columnName] = {
			value: cd.value ?? "",
			displayValue: cd.displayValue ?? cd.value ?? "",
			...(isReference && cd.value ? { link: cd.value } : {}),
		};
	}
	return {
		sysId: row.uniqueId ?? "",
		fields,
		className: row.className,
		displayValue: row.displayValue,
	};
}

/** Normalize one `allColumns` entry into {@link ListColumn}. */
function toListColumn(def: RecordListColumnDef): ListColumn {
	const data = def.columnData;
	const internalType = data?.internalType ?? def.internalType;
	const isReference = internalType === InternalColumnTypes.Reference;
	return {
		name: def.columnName,
		label: data?.fullLabel || data?.label || def.columnName,
		internalType,
		// For a reference column `tableName` is the *target* table; for others
		// it's the column's defining table, so only surface it for references.
		referenceTable: isReference ? data?.tableName : undefined,
		referenceDisplayField: isReference
			? data?.referenceDisplayName || undefined
			: undefined,
		sortable: data?.isSortable ?? true,
		groupable: data?.isGroupable ?? true,
		isChoice: data?.isChoice ?? false,
	};
}

/* ─── available columns picker (fieldNameListDataRetriever + personalize_columns) ─── */

/**
 * One field a table's list layout could show, independent of what's currently displayed.
 *
 * @category List API
 */
export type AvailableColumn = {
	/** Field name — dot-walked for a related-table field (e.g. `model.display_name`). */
	field: string;
	/** Display label. */
	label: string;
	/** Whether the field itself is a reference. */
	isReference: boolean;
	/** Target table when `isReference`. */
	referenceTable?: string;
};

/** @category List API */
export type FetchAvailableColumnsOptions = {
	/** Table to list fields for (e.g. `incident`). */
	table: string;
	/**
	 * Include extended fields from related tables (e.g. `ref_alm_license.rights`).
	 * @default true
	 */
	allowExtendedFields?: boolean;
} & RequestOptions;

/**
 * Fetch every field available on a table, independent of what the current
 * list layout displays.
 *
 * POSTs the `snListSelector` operation to `/api/now/graphql`. `table` is sent
 * as `referenceFieldTableName`, with `tableName` left blank — see
 * {@link SN_FIELD_NAME_LIST_QUERY}.
 *
 * @category List API
 */
export async function fetchAvailableColumns(
	options: FetchAvailableColumnsOptions,
): Promise<AvailableColumn[]> {
	const body: GraphQLFieldNameListResponse = await instanceRequest(
		GRAPHQL_PATH,
		"POST",
		{
			data: {
				operationName: SN_FIELD_NAME_LIST_OPERATION_NAME,
				query: SN_FIELD_NAME_LIST_QUERY,
				variables: {
					tableName: "",
					referenceFieldTableName: options.table,
					allowExtendedFields: options.allowExtendedFields ?? true,
				},
			},
		},
		options.instance,
	);

	if (body.errors?.length) {
		throw new Error(
			`[ui] GraphQL error: ${body.errors.map((e) => e.message).join("; ")}`,
		);
	}

	const lists =
		body.data?.GlideLayout_Query?.fieldNameListDataRetriever?.fieldGlideList ??
		[];
	return lists.flatMap((list) =>
		(list.fieldNameData ?? []).map((f) => ({
			field: f.value,
			label: f.displayValue || f.value,
			isReference: f.isFieldReferenceType ?? false,
			referenceTable: f.referenceDataKey ?? undefined,
		})),
	);
}

/** @category List API */
export type SaveListColumnsOptions = {
	/** Table whose column preference is being saved. */
	table: string;
	/** Field names to persist as the displayed columns, in order. */
	fields: string[];
	/** List view the preference applies to. */
	view?: string;
} & RequestOptions;

/**
 * Persist a table's selected column set as the current user's personalized
 * list layout. PATCHes `/api/now/ui/personalize_columns/{table}` with the
 * field list as `sysparm_fields` (comma-joined, order preserved). A later
 * `getListLayout` fetch with no explicit `columns` override picks up this
 * preference as its default.
 *
 * @category List API
 */
export async function saveListColumns(
	options: SaveListColumnsOptions,
): Promise<void> {
	await instanceRequest(
		`/api/now/ui/personalize_columns/${encodeURIComponent(options.table)}`,
		"PATCH",
		{
			params: {
				sysparm_fields: options.fields.join(","),
				sysparm_view: options.view ?? "",
				sysparm_relationship_id: "",
			},
		},
		options.instance,
	);
}

/**
 * Options for the reference typeahead. `table` + `field` identify the
 * reference field on the parent record; the server resolves the target
 * table and applies the field's reference qualifier itself.
 *
 * @category Form API
 */
export type FetchReferenceDataOptions = {
	/** Parent record's table (e.g. `sc_req_item`). */
	table: string;
	/** Reference field name on that table (e.g. `watch_list`). */
	field: string;
	/** Typed search text. A leading `*` triggers a "contains" search. */
	chars: string;
	/** Parent record sys_id (for ref-qual context). */
	sysId?: string;
	/** Max rows to return. Defaults to 25. */
	limit?: number;
	offset?: number;
	/** Skip the field's reference qualifier. Defaults to false. */
	ignoreRefQual?: boolean;
	/** Additional encoded query to AND with the ref qualifier. */
	query?: string;
	/** Display column key (referenceKey). */
	referenceKey?: string;
	/** Resolve against a different table than the field's declared target. */
	overrideReferenceTable?: string;
	sortBy?: string;
	/**
	 * Order results by the reference's display column. Passed through as the
	 * Glide GraphQL `orderByDisplayColumn` argument.
	 * @default true
	 */
	orderByDisplayColumn?: boolean;
	/** Unsaved field changes on the parent record, serialized. */
	serializedChanges?: string;
	encodedRecord?: string;
} & RequestOptions;

/**
 * Download an attachment's file, such as the image behind a `user_image` field.
 *
 * @category Form API
 */
export async function fetchAttachment(
	sysId: string,
	options: RequestOptions = {},
): Promise<Blob> {
	const body: unknown = await instanceRequest(
		`/api/now/attachment/${encodeURIComponent(sysId)}/file`,
		"GET",
		{ responseType: "blob" },
		options.instance,
	);
	if (!(body instanceof Blob))
		throw new Error(
			'[ui] httpClient.request must resolve { data: <Blob> } for responseType "blob": return { data: await res.blob() }.',
		);
	return body;
}

/**
 * Run the reference field lookup. Returns the raw `referenceDataRetriever`
 * payload (recent + matched lists). Throws on GraphQL errors or a missing
 * payload. See {@link FetchReferenceDataOptions} for `chars` / `*` semantics.
 *
 * @internal Raw wire fetch — see {@link lookupReferences} for the normalized,
 * `ReferenceOption`-returning entry point most callers want.
 */
export async function fetchReferenceData(
	options: FetchReferenceDataOptions,
): Promise<ReferenceDataRetriever> {
	const body: GraphQLReferenceDataResponse = await instanceRequest(
		GRAPHQL_PATH,
		"POST",
		{
			data: {
				operationName: SN_REFERENCE_DATA_OPERATION_NAME,
				query: SN_REFERENCE_DATA_QUERY,
				variables: {
					table: options.table,
					field: options.field,
					chars: options.chars,
					sys_id: toRequestSysId(options.sysId),
					encodedRecord: options.encodedRecord ?? "",
					serializedChanges: options.serializedChanges ?? "{}",
					ignoreRefQual: options.ignoreRefQual ?? false,
					paginationLimit: options.limit ?? 25,
					paginationOffset: options.offset ?? 0,
					sortBy: options.sortBy ?? "",
					referenceKey: options.referenceKey ?? "",
					overrideReferenceTable: options.overrideReferenceTable ?? "",
					query: options.query ?? "",
					orderByDisplayColumn: options.orderByDisplayColumn ?? true,
				},
			},
		},
		options.instance,
	);

	if (body.errors?.length) {
		throw new Error(
			`[ui] GraphQL error: ${body.errors.map((e) => e.message).join("; ")}`,
		);
	}

	const retriever = body.data?.GlideLayout_Query?.referenceDataRetriever;
	if (!retriever) {
		throw new Error("[ui] GraphQL response missing referenceDataRetriever");
	}
	return retriever;
}

/* ─── dependent choice list (choiceDataRetriever GraphQL) ─── */

/** @category List API */
export type FetchChoiceDataOptions = {
	/** Table the field belongs to (e.g. `incident`). */
	table: string;
	/** The choice field's name (e.g. `subcategory`). */
	field: string;
	/** Record sys_id, for dependency context. */
	sysId?: string;
	/**
	 * Serialized field changes (a JSON object of field name → value) so the
	 * server filters the choice list by the controlling field's current value —
	 * e.g. `{"category":"software"}`. Omit for a field with no dependency.
	 */
	serializedChanges?: string;
} & RequestOptions;

/**
 * Fetch the choice list for a field, filtered by the controlling field's
 * value carried in `serializedChanges`. Used to refresh a dependent choice
 * field's options when its controlling field changes (e.g. `subcategory`
 * after `category` is picked). Returns the choices as {@link ChoiceDataOption}.
 *
 * @category List API
 */
export async function fetchChoiceData(
	options: FetchChoiceDataOptions,
): Promise<ChoiceDataOption[]> {
	const body: GraphQLChoiceDataResponse = await instanceRequest(
		GRAPHQL_PATH,
		"POST",
		{
			data: {
				operationName: SN_CHOICE_DATA_OPERATION_NAME,
				query: SN_CHOICE_DATA_QUERY,
				variables: {
					table: options.table,
					field: options.field,
					sysId: toRequestSysId(options.sysId),
					serializedChanges: options.serializedChanges ?? "{}",
				},
			},
		},
		options.instance,
	);

	if (body.errors?.length) {
		throw new Error(
			`[now-schema-ui] GraphQL error: ${body.errors.map((e) => e.message).join("; ")}`,
		);
	}

	const retriever = body.data?.GlideLayout_Query?.choiceDataRetriever;
	if (!retriever) {
		throw new Error(
			"[now-schema-ui] GraphQL response missing choiceDataRetriever",
		);
	}
	return retriever.choice ?? [];
}

/** @category List API */
export type ChoiceListOptions = {
	/** Table the choice list is scoped to (e.g. `incident`). */
	table: string;
	/** The choice field's name (e.g. `state`). */
	field: string;
} & RequestOptions;

/**
 * Fetch a field's choice list straight from `sys_choice`, scoped to the exact
 * table (`name=<table>`) rather than whatever table originally declared the
 * field. A subtable can define its own choice set for an inherited field —
 * `state` is the standard example: `incident`, `problem`, and `change_request`
 * each have a distinct workflow, so each defines its own `sys_choice` rows for
 * `state` (e.g. incident's `7` is "Closed"; the base `task`'s `7` is "Closed
 * Skipped"). `choiceDataRetriever` ({@link fetchChoiceData}) resolves against
 * the field's *declaring* table and misses this override, so a choice-backed
 * filter built from it can show labels that don't match what the list
 * actually displays.
 *
 * `sys_choice` holds a row for each translation. This returns the user's
 * translation of each choice, or the `en` one when there is none.
 *
 * Returns `[]` when the table has no override of its own (the common case,
 * e.g. `incident.priority` — only `task` defines it) — callers should fall
 * back to {@link fetchChoiceData} in that case; see {@link fetchListFilterChoiceOptions}.
 *
 * @category List API
 */
export async function fetchTableChoiceOptions(
	options: ChoiceListOptions,
): Promise<ChoiceDataOption[]> {
	const rows = await fetchSysChoiceRows(
		options.table,
		`element=${options.field}`,
		"ORDERBYsequence",
		options.instance,
	);
	return rows.map((r) => ({ value: r.value ?? "", label: r.label ?? "" }));
}

const FALLBACK_CHOICE_LANGUAGE = "en";

type SysChoiceRow = {
	element?: string;
	value?: string;
	label?: string;
	language?: string;
};

type GraphQLUserLanguageResponse = {
	data?: { GlideDomain_Query?: { user?: { language?: string | null } | null } };
};

/** The session user's language, or `en` when the instance reports none or the lookup fails. */
async function fetchUserLanguage(instance?: InstanceOptions): Promise<string> {
	const body: GraphQLUserLanguageResponse | undefined = await instanceRequest(
		GRAPHQL_PATH,
		"POST",
		{
			data: {
				operationName: SN_USER_LANGUAGE_OPERATION_NAME,
				query: SN_USER_LANGUAGE_QUERY,
			},
		},
		instance,
	).catch(() => undefined);
	return (
		body?.data?.GlideDomain_Query?.user?.language || FALLBACK_CHOICE_LANGUAGE
	);
}

/** The active `sys_choice` rows of `table` that match `condition`, one translation of each choice. */
async function fetchSysChoiceRows(
	table: string,
	condition: string,
	orderBy: string,
	instance?: InstanceOptions,
): Promise<SysChoiceRow[]> {
	const [body, language] = await Promise.all([
		instanceRequest(
			"/api/now/table/sys_choice",
			"GET",
			{
				params: {
					sysparm_query: `name=${table}^${condition}^inactive=false^${orderBy}`,
					sysparm_fields: "element,value,label,language",
				},
			},
			instance,
		),
		fetchUserLanguage(instance),
	]);
	const rows: SysChoiceRow[] = body?.result ?? [];
	return oneRowPerChoice(rows, language);
}

/** Each choice's row in `language`, else its `en` row, else its row with no language, in the kept rows' order. */
function oneRowPerChoice(
	rows: SysChoiceRow[],
	language: string,
): SysChoiceRow[] {
	const preference = (row: SysChoiceRow) => {
		if (row.language === language) return 3;
		if (row.language === FALLBACK_CHOICE_LANGUAGE) return 2;
		return row.language ? 0 : 1;
	};
	const kept = new Map<string, { row: SysChoiceRow; position: number }>();
	rows.forEach((row, position) => {
		const rank = preference(row);
		if (rank === 0) return;
		const key = JSON.stringify([row.element ?? "", row.value ?? ""]);
		const current = kept.get(key);
		if (!current || rank > preference(current.row)) {
			kept.set(key, { row, position });
		}
	});
	return [...kept.values()]
		.sort((a, b) => a.position - b.position)
		.map(({ row }) => row);
}

/**
 * Choice options for a list column filter: prefers the table's own
 * `sys_choice` override ({@link fetchTableChoiceOptions}) and falls back to
 * the field's declaring-table list ({@link fetchChoiceData}) when the table
 * has no override. Together these resolve the same choice list the platform
 * actually displays, whichever table defines it.
 *
 * @category List API
 */
export async function fetchListFilterChoiceOptions(
	options: ChoiceListOptions,
): Promise<ChoiceDataOption[]> {
	const ownChoices = await fetchTableChoiceOptions(options);
	if (ownChoices.length > 0) return ownChoices;
	return fetchChoiceData(options);
}

/** @internal Only used by {@link fetchTableChoiceOptionsBatch}/{@link fetchListFilterChoiceOptionsBatch}. */
export type ChoiceListBatchOptions = {
	/** Table the choice lists are scoped to (e.g. `incident`). */
	table: string;
	/** Field names to fetch choices for, e.g. every filterable list column. */
	fields: string[];
} & RequestOptions;

/**
 * Batched form of {@link fetchTableChoiceOptions}: one `sys_choice` REST call
 * and one user-language call for every field at once
 * (`elementIN<f1>,<f2>,...`) instead of one pair of calls per
 * field. Returns a map keyed by field name; a field with no table override
 * maps to `[]`, same as the single-field function.
 *
 * @internal Transport-optimization variant — see {@link fetchTableChoiceOptions}.
 */
export async function fetchTableChoiceOptionsBatch(
	options: ChoiceListBatchOptions,
): Promise<Record<string, ChoiceDataOption[]>> {
	const result: Record<string, ChoiceDataOption[]> = {};
	for (const field of options.fields) result[field] = [];
	if (options.fields.length === 0) return result;

	const rows = await fetchSysChoiceRows(
		options.table,
		`elementIN${options.fields.join(",")}`,
		"ORDERBYelement^ORDERBYsequence",
		options.instance,
	);
	for (const r of rows) {
		if (!r.element || !(r.element in result)) continue;
		result[r.element].push({ value: r.value ?? "", label: r.label ?? "" });
	}
	return result;
}

/** @internal Only used by {@link fetchChoiceDataBatch}. */
export type FetchChoiceDataBatchOptions = {
	/** Table the fields belong to (e.g. `incident`). */
	table: string;
	/** Field names to fetch choices for. */
	fields: string[];
	/** Record sys_id, for dependency context. */
	sysId?: string;
	/** Serialized field changes — see {@link FetchChoiceDataOptions.serializedChanges}. */
	serializedChanges?: string;
} & RequestOptions;

/**
 * Batched form of {@link fetchChoiceData}: aliases one `choiceDataRetriever`
 * selection per field into a single GraphQL POST instead of one round-trip
 * per field. Returns a map keyed by field name.
 *
 * @internal Transport-optimization variant — see {@link fetchChoiceData}.
 */
export async function fetchChoiceDataBatch(
	options: FetchChoiceDataBatchOptions,
): Promise<Record<string, ChoiceDataOption[]>> {
	const result: Record<string, ChoiceDataOption[]> = {};
	for (const field of options.fields) result[field] = [];
	if (options.fields.length === 0) return result;

	const alias = (i: number) => `f${i}`;
	const fieldArgs = options.fields
		.map((_, i) => `$field${i}: String!`)
		.join("\n        ");
	const selections = options.fields
		.map(
			(_, i) => `            ${alias(i)}: choiceDataRetriever(
                tableName: $table
                fieldName: $field${i}
                sysId: $sysId
                serializedChanges: $serializedChanges
            ) {
                choice { value label }
            }`,
		)
		.join("\n");
	const query = `
    query ${SN_CHOICE_DATA_BATCH_OPERATION_NAME}(
        $table: String!
        ${fieldArgs}
        $sysId: String
        $serializedChanges: String
    ) {
        GlideLayout_Query {
${selections}
        }
    }`;

	const gqlVariables: Record<string, unknown> = {
		table: options.table,
		sysId: toRequestSysId(options.sysId),
		serializedChanges: options.serializedChanges ?? "{}",
	};
	options.fields.forEach((field, i) => {
		gqlVariables[`field${i}`] = field;
	});

	const body: GraphQLChoiceDataBatchResponse = await instanceRequest(
		GRAPHQL_PATH,
		"POST",
		{
			data: {
				operationName: SN_CHOICE_DATA_BATCH_OPERATION_NAME,
				query,
				variables: gqlVariables,
			},
		},
		options.instance,
	);

	if (body.errors?.length) {
		throw new Error(
			`[ui] GraphQL error: ${body.errors.map((e) => e.message).join("; ")}`,
		);
	}
	const layer = body.data?.GlideLayout_Query ?? {};
	options.fields.forEach((field, i) => {
		result[field] = layer[alias(i)]?.choice ?? [];
	});
	return result;
}

/**
 * Batched form of {@link fetchListFilterChoiceOptions}: resolves choice
 * options for every given field in three requests total — one `sys_choice`
 * REST call, one user-language call, and one GraphQL fallback call, each
 * covering every field at once — instead of up to three *per field*. Used by `<NowList>`'s
 * filter row, which otherwise fires this lookup once per filterable column.
 *
 * The two calls run concurrently rather than the fallback waiting on the REST
 * call's result to know which fields need it: since a field can only need one
 * or the other (never both), firing both for the full field set and merging
 * — preferring the table's own `sys_choice` override, falling back to the
 * declaring-table result — halves the wall-clock cost of populating the
 * filter row's dropdowns, at the cost of computing (and discarding) the
 * GraphQL fallback for fields that turn out to have their own override. That
 * waste is bounded by the caller only including real choice-backed fields in
 * the first place (see `NowList`'s `isChoice`-gated field list), so it stays
 * small.
 *
 * @internal Transport-optimization variant — see {@link fetchListFilterChoiceOptions}.
 */
export async function fetchListFilterChoiceOptionsBatch(
	options: ChoiceListBatchOptions,
): Promise<Record<string, ChoiceDataOption[]>> {
	if (options.fields.length === 0) return {};
	const [own, fallback] = await Promise.all([
		fetchTableChoiceOptionsBatch(options),
		fetchChoiceDataBatch({
			table: options.table,
			fields: options.fields,
			instance: options.instance,
		}),
	]);
	const merged: Record<string, ChoiceDataOption[]> = {};
	for (const field of options.fields) {
		merged[field] = own[field].length > 0 ? own[field] : fallback[field];
	}
	return merged;
}
