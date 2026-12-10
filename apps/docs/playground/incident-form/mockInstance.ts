/**
 * A stand-in for a ServiceNow instance, in memory. NowForm's table mode sends
 * its requests through `instance.httpClient`, so this client answers the
 * endpoints the form calls, the way the platform would: it serves the
 * incident's layout and values, looks up callers, and takes updates and
 * deletes through the Glide record API. Like a business rule calling
 * `gs.addInfoMessage`, each write returns a session notification, which the
 * form shows as a message. A delete only reports that it was requested and
 * keeps the record, so the example stays usable. Pass it to a
 * `NowInstanceProvider`.
 */
import type { InstanceOptions } from "@servicenow/ui-sdk";
import {
	fields,
	record,
	referenceDisplay,
	SYS_ID,
	sectionLayout,
	users,
} from "./data";

const TABLE = "incident";
/** Makes the loading and saving states visible, as a real round-trip would. */
const LATENCY_MS = 400;

/** The incident the example opens, as stored. */
const stored = { ...record };

function displayValue(name: string, value: string): string {
	const field = fields.find((f) => f.name === name);
	const choice = field?.choices?.find((c) => c.value === value);
	return choice?.displayValue ?? referenceDisplay[name]?.[value] ?? value;
}

/** The `GlideLayout_Query.formLayout` backend, for the one stored incident. */
function formLayout(sysId: string) {
	const found = sysId === SYS_ID;
	return {
		data: {
			GlideLayout_Query: {
				formLayout: {
					baseTable: TABLE,
					table: TABLE,
					sysId,
					isValidRecord: found,
					canReadRecord: found,
					lastErrorMessage: found ? "" : "Record not found",
					encodedRecord: "",
					recordMetadata: { modCount: 1 },
					formMessages: [],
					fieldMessages: [],
					sectionLayout,
					recordValues: fields.map(({ name }) => {
						const value = found ? (stored[name] ?? "") : "";
						return {
							name,
							value,
							displayValue: displayValue(name, value),
							valuesList: [],
						};
					}),
					fieldStates: [],
					elementsData: fields.map((f) => ({
						name: f.name,
						dictionary: {
							type: f.type,
							name: f.name,
							label: f.label,
							fieldHint: "",
							canWrite: !f.readonly,
							canRead: true,
							canCreate: !f.readonly,
							internalType: f.type,
							isMandatory: f.mandatory ?? false,
							sys_readonly: f.readonly ?? false,
							attributes: [],
							scope: "global",
							schemaTableName: TABLE,
							maxLength: f.maxLength ?? 40,
							dependentField: null,
							dependentTable: null,
							readOnlyOption: "",
						},
						...(f.choices ? { choices: f.choices } : {}),
						...(f.reference
							? { reference: f.reference, referenceKey: "name" }
							: {}),
						maxLength: f.maxLength ?? 40,
						defaultRows: null,
					})),
				},
			},
			GlideDataLookupQuery_Query: { dataLookup: { fields: [] } },
			// No platform UI Actions on this record; the built-in Save covers it.
			GlideUIAction_Query: {
				uiActions: { formButtons: [], formMenuItems: [] },
			},
		},
	};
}

/**
 * The `referenceDataRetriever` backend, for the Caller field: users whose name
 * starts with the typed text, or contains it after a leading `*`.
 */
function referenceData(chars: string) {
	const text = chars.replace(/^\*/, "").toLowerCase();
	const matches = Object.entries(users).filter(([, name]) =>
		chars.startsWith("*")
			? name.toLowerCase().includes(text)
			: name.toLowerCase().startsWith(text),
	);
	return {
		data: {
			GlideLayout_Query: {
				referenceDataRetriever: {
					totalCount: matches.length,
					recentCount: 0,
					matchesCount: matches.length,
					referenceRecentDataList: [],
					referenceDataList: matches.map(([sysId, name]) => ({
						sysId,
						referenceKeyValue: name,
						referenceData: [{ key: "name", value: name }],
					})),
				},
			},
		},
	};
}

type GraphQLRequest = {
	operationName: string;
	variables: { layoutSysId?: string; chars?: string };
};

function graphql({ operationName, variables }: GraphQLRequest) {
	switch (operationName) {
		case "nowUiForm":
			return formLayout(variables.layoutSysId ?? "");
		case "snRecordReferenceConnected":
			return referenceData(variables.chars ?? "");
		default:
			throw new Error(`Mock instance: no handler for "${operationName}".`);
	}
}

/** An update: store the submitted values and echo the record back. */
function update(payload: Record<string, unknown>) {
	for (const { name, readonly } of fields) {
		if (!readonly && name in payload)
			stored[name] = String(payload[name] ?? "");
	}
	return {
		result: { ...stored, sys_id: SYS_ID },
		session: {
			notifications: [
				{ type: "info", text: `Incident ${stored.number} updated.` },
			],
		},
	};
}

/** A delete: keep the record, and say the delete was requested. */
function remove() {
	return {
		session: {
			notifications: [
				{
					type: "info",
					text: `Delete requested for Incident ${stored.number}.`,
				},
			],
		},
	};
}

export const mockInstance: InstanceOptions = {
	baseUrl: "",
	httpClient: {
		// The SDK reads the body from `response.data`.
		async request(url, method, options) {
			await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
			return { data: respond(url.split("?")[0], method, options) };
		},
	},
};

function respond(path: string, method: string, options: { data?: unknown }) {
	if (path === "/api/now/graphql" && method === "POST") {
		return graphql(options.data as GraphQLRequest);
	}
	if (path === `/api/now/ui/glideRecord/${TABLE}/${SYS_ID}`) {
		if (method === "PUT")
			return update(options.data as Record<string, unknown>);
		if (method === "DELETE") return remove();
	}
	throw new Error(`Mock instance: no handler for ${method} ${path}.`);
}
