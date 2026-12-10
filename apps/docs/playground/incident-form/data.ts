/** The incident the NowForm docs example opens, as the instance stores it. */
export const SYS_ID = "1c741bd70b2322007518478d83673af3";

type Choice = { value: string; displayValue: string };

const levels: Choice[] = [
	{ value: "1", displayValue: "1 - High" },
	{ value: "2", displayValue: "2 - Medium" },
	{ value: "3", displayValue: "3 - Low" },
];

/** The dictionary entries of the fields on the form, in `elementsData` shape. */
type Field = {
	name: string;
	label: string;
	type: string;
	mandatory?: boolean;
	readonly?: boolean;
	maxLength?: number;
	choices?: Choice[];
	reference?: string;
};

export const fields: Field[] = [
	{ name: "number", label: "Number", type: "string", readonly: true },
	{
		name: "caller_id",
		label: "Caller",
		type: "reference",
		reference: "sys_user",
		mandatory: true,
	},
	{
		name: "category",
		label: "Category",
		type: "string",
		choices: [
			{ value: "inquiry", displayValue: "Inquiry / Help" },
			{ value: "software", displayValue: "Software" },
			{ value: "hardware", displayValue: "Hardware" },
			{ value: "network", displayValue: "Network" },
		],
	},
	{
		name: "state",
		label: "State",
		type: "integer",
		choices: [
			{ value: "1", displayValue: "New" },
			{ value: "2", displayValue: "In Progress" },
			{ value: "3", displayValue: "On Hold" },
			{ value: "6", displayValue: "Resolved" },
		],
	},
	{ name: "impact", label: "Impact", type: "integer", choices: levels },
	{ name: "urgency", label: "Urgency", type: "integer", choices: levels },
	{
		name: "short_description",
		label: "Short description",
		type: "string",
		maxLength: 160,
	},
	{
		name: "description",
		label: "Description",
		type: "string",
		maxLength: 4000,
	},
];

/** The form view's one section, two columns over a full-width row. */
export const sectionLayout = [
	{
		sysId: "incident-default",
		caption: "",
		captionDisplay: "Incident",
		rows: [
			[
				{ fields: ["number", "caller_id", "category"] },
				{ fields: ["state", "impact", "urgency"] },
			],
			[{ fields: ["short_description", "description"] }],
		],
	},
];

/** The stored record: raw values. */
export const record: Record<string, string> = {
	number: "INC0010023",
	caller_id: "62826bf03710200044e0bfc8bcbe5df1",
	category: "network",
	state: "2",
	impact: "2",
	urgency: "1",
	short_description: "VPN drops every few minutes",
	description: "Started after the client update on Monday. Munich office only.",
};

/** The `sys_user` records the Caller field looks up, by sys_id. */
export const users: Record<string, string> = {
	"62826bf03710200044e0bfc8bcbe5df1": "Abel Tuter",
	"46d44a23a9fe19810012d100cca80666": "Beth Anglin",
	"5137153cc611227c000bbd1bd8cd2005": "Fred Luddy",
	"46c6f9efa9fe198101ddf5eed9adf6e7": "Charlie Whitherspoon",
};

/** Display values that differ from the raw value. */
export const referenceDisplay: Record<string, Record<string, string>> = {
	caller_id: users,
};
