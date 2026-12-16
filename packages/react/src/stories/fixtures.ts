/**
 * Static fixtures for Storybook stories.
 *
 * Mirrors every preset from examples/playground-app/src/client/presets.ts,
 * restricted to offline-renderable (schema-mode) forms and data-mode lists.
 * Table-mode presets are adapted to schema mode using the same schema/ui/data.
 */

import type { ListRecord, UISchema } from "@servicenow/ui-sdk";
import type { JSONSchema7 } from "json-schema";
import type { NowListColumn } from "../components/NowList";

/* ─────────────────────────────────────────────────────────────────────────
 * NowForm — schema-mode fixtures
 * ───────────────────────────────────────────────────────────────────────── */

export type FormFixture = {
	label: string;
	schema: JSONSchema7;
	ui: UISchema;
	/** Initial values (the stories drive this through useState). */
	data: Record<string, unknown>;
};

/* ── sys_user ──────────────────────────────────────────────────────────────
 * Real GraphQL formLayout response for sys_user.
 * Used by NowForm.stories.tsx's Default, Selective, and Advanced stories.
 * ───────────────────────────────────────────────────────────────────────── */

const sysUserSchema = {
	type: "object",
	properties: {
		user_name: { title: "User ID", type: "string", maxLength: 40 },
		first_name: { title: "First name", type: "string", maxLength: 50 },
		last_name: { title: "Last name", type: "string", maxLength: 50 },
		title: { title: "Title", type: "string", maxLength: 60 },
		department: {
			title: "Department",
			type: "string",
			"x-snc-reference": { table: "cmn_department", displayField: "name" },
		},
		user_password: { title: "Password", type: "string", maxLength: 100 },
		password_needs_reset: {
			title: "Password needs reset",
			description: "User will be prompted to change password at next login",
			type: "boolean",
		},
		locked_out: {
			title: "Locked out",
			description: "When checked, user cannot login",
			type: "boolean",
		},
		active: {
			title: "Active",
			description: "Inactive users do not show in user choice lists",
			type: "boolean",
		},
		identity_type: {
			title: "Identity type",
			type: "string",
			oneOf: [
				{ const: "", title: "-- None --" },
				{ const: "human", title: "Human" },
				{ const: "machine", title: "Machine" },
				{ const: "ai_agent", title: "AI" },
				{ const: "unclassified", title: "-" },
			],
		},
		web_service_access_only: {
			title: "Web service access only",
			description:
				"Prevent user from accessing UI, and require a SOAP role to make API protocol calls",
			type: "boolean",
		},
		internal_integration_user: {
			title: "Internal Integration User",
			type: "boolean",
		},
		email: {
			title: "Email",
			type: "string",
			format: "email",
			maxLength: 100,
		},
		preferred_language: {
			title: "Language",
			type: "string",
			oneOf: [
				{ const: "", title: "-- None --" },
				{ const: "en", title: "English" },
			],
		},
		notification: {
			title: "Notification",
			description:
				"Enable or disable notifications for this user ie. email, SMS etc",
			type: "string",
			oneOf: [
				{ const: "1", title: "Disable" },
				{ const: "2", title: "Enable" },
			],
		},
		calendar_integration: {
			title: "Calendar integration",
			type: "string",
			oneOf: [
				{ const: "", title: "-- None --" },
				{ const: "1", title: "Outlook" },
			],
		},
		time_zone: {
			title: "Time zone",
			type: "string",
			oneOf: [
				{ const: "", title: "System (America/Los_Angeles)" },
				{ const: "Canada/Atlantic", title: "Canada/Atlantic" },
				{ const: "Canada/Central", title: "Canada/Central" },
				{ const: "Canada/Eastern", title: "Canada/Eastern" },
				{ const: "Canada/Mountain", title: "Canada/Mountain" },
				{ const: "Canada/Pacific", title: "Canada/Pacific" },
				{ const: "Europe/Amsterdam", title: "Europe/Amsterdam" },
				{ const: "Europe/Berlin", title: "Europe/Berlin" },
				{ const: "Europe/Brussels", title: "Europe/Brussels" },
				{ const: "Europe/Copenhagen", title: "Europe/Copenhagen" },
				{ const: "Europe/Dublin", title: "Europe/Dublin" },
				{ const: "Europe/London", title: "Europe/London" },
				{ const: "Europe/Madrid", title: "Europe/Madrid" },
				{ const: "Europe/Paris", title: "Europe/Paris" },
				{ const: "Europe/Rome", title: "Europe/Rome" },
				{ const: "Europe/Stockholm", title: "Europe/Stockholm" },
				{ const: "Europe/Zurich", title: "Europe/Zurich" },
				{ const: "GMT", title: "GMT" },
				{ const: "Hongkong", title: "Hongkong" },
				{ const: "US/Arizona", title: "US/Arizona" },
				{ const: "US/Central", title: "US/Central" },
				{ const: "US/Eastern", title: "US/Eastern" },
				{ const: "US/Hawaii", title: "US/Hawaii" },
				{ const: "US/Mountain", title: "US/Mountain" },
				{ const: "US/Pacific", title: "US/Pacific" },
			],
		},
		date_format: {
			title: "Date format",
			description:
				"Display dates with this format (blank means system default)",
			type: "string",
			oneOf: [
				{ const: "", title: "System (yyyy-MM-dd)" },
				{ const: "MM/dd/yy", title: "MM/dd/yy" },
				{ const: "dd/MM/yy", title: "dd/MM/yy" },
				{ const: "MM-dd-yyyy", title: "MM-dd-yyyy" },
				{ const: "MM/dd/yyyy", title: "MM/dd/yyyy" },
				{ const: "dd-MM-yyyy", title: "dd-MM-yyyy" },
				{ const: "dd/MM/yyyy", title: "dd/MM/yyyy" },
				{ const: "dd.MM.yyyy", title: "dd.MM.yyyy" },
				{ const: "yyyy/MM/dd", title: "yyyy/MM/dd" },
				{ const: "yyyy.MM.dd", title: "yyyy.MM.dd" },
				{ const: "yyyy-MM-dd", title: "yyyy-MM-dd" },
			],
		},
		phone: {
			title: "Business phone",
			type: "string",
			maxLength: 40,
			"x-snc-internal-type": "ph_number",
		},
		mobile_phone: {
			title: "Mobile phone",
			type: "string",
			maxLength: 40,
			"x-snc-internal-type": "ph_number",
		},
		photo: { title: "Photo", type: "string", maxLength: 40 },
	},
} as JSONSchema7;

const sysUserUi: UISchema = {
	fields: {
		user_password: { "ui:widget": "password" },
	},
	layout: {
		sections: [
			{
				sysId: "5134502bc611227c019dbdc4d7e32319",
				caption: "",
				captionDisplay: "User",
				rows: [
					[
						{
							fields: [
								"user_name",
								"first_name",
								"last_name",
								"title",
								"department",
								"user_password",
								"password_needs_reset",
								"locked_out",
								"active",
								"identity_type",
								"web_service_access_only",
								"internal_integration_user",
							],
						},
						{
							fields: [
								"email",
								"preferred_language",
								"notification",
								"calendar_integration",
								"time_zone",
								"date_format",
								"phone",
								"mobile_phone",
								"photo",
							],
						},
					],
				],
			},
		],
	},
};

const sysUserData = {
	calendar_integration: "1",
	user_name: "john.doe",
	locked_out: false,
	last_name: "Doe",
	active: true,
	web_service_access_only: false,
	notification: "2",
	internal_integration_user: false,
	department: "9a7ed3f03710200044e0bfc8bcbe5db7",
	first_name: "John",
	title: "Support Engineer",
	email: "john.doe@example.com",
	password_needs_reset: false,
};

export const sysUserFixture: FormFixture = {
	label: "sys_user",
	schema: sysUserSchema,
	ui: sysUserUi,
	data: sysUserData,
};

/** A small, hand-authored schema unrelated to any ServiceNow table. */
const byoSchema: FormFixture = {
	label: "BYO schema",
	schema: {
		type: "object",
		properties: {
			title: { type: "string", title: "Title", maxLength: 80 },
			body: { type: "string", title: "Body" },
			priority: {
				type: "string",
				title: "Priority",
				oneOf: [
					{ const: "low", title: "Low" },
					{ const: "med", title: "Medium" },
					{ const: "high", title: "High" },
				],
			},
			published: { type: "boolean", title: "Published" },
			due_date: { type: "string", format: "date", title: "Due date" },
		},
		required: ["title"],
	} as JSONSchema7,
	ui: {
		fields: {
			body: { "ui:widget": "textarea", "ui:options": { rows: 4 } },
			priority: { "ui:widget": "radio" },
		},
	},
	data: { title: "Hello, world", priority: "med", published: true },
};

export const formFixtures = {
	byoSchema,
} satisfies Record<string, FormFixture>;

/* ─────────────────────────────────────────────────────────────────────────
 * NowList — data-mode fixtures (BYO records + columns)
 * ───────────────────────────────────────────────────────────────────────── */

function row(sysId: string, fields: Record<string, string>): ListRecord {
	return {
		sysId,
		fields: Object.fromEntries(
			Object.entries(fields).map(([k, v]) => [
				k,
				{ value: v, displayValue: v },
			]),
		),
	};
}

export const listColumns: NowListColumn[] = [
	{ field: "number", label: "Number", width: 120 },
	{ field: "short_description", label: "Short description" },
	{ field: "priority", label: "Priority", width: 120 },
	{ field: "state", label: "State", width: 140 },
	{ field: "assigned_to", label: "Assigned to", width: 160 },
];

export const listRecords: ListRecord[] = [
	row("a1", {
		number: "INC0010001",
		short_description: "Email is down",
		priority: "1 - Critical",
		state: "In Progress",
		assigned_to: "John Doe",
	}),
	row("a2", {
		number: "INC0010002",
		short_description: "VPN drops every few minutes",
		priority: "2 - High",
		state: "New",
		assigned_to: "Beth Anglin",
	}),
	row("a3", {
		number: "INC0010003",
		short_description: "Printer on 3rd floor jammed",
		priority: "4 - Low",
		state: "Resolved",
		assigned_to: "Fred Luddy",
	}),
	row("a4", {
		number: "INC0010004",
		short_description: "Laptop won't boot after update",
		priority: "2 - High",
		state: "In Progress",
		assigned_to: "John Doe",
	}),
	row("a5", {
		number: "INC0010005",
		short_description: "Request for new monitor",
		priority: "4 - Low",
		state: "New",
		assigned_to: "Beth Anglin",
	}),
];

/* ─────────────────────────────────────────────────────────────────────────
 * NowList — one column per filter operator menu (see LIST_FILTER_TYPE_OPERATORS)
 * ───────────────────────────────────────────────────────────────────────── */

type TypedCell = string | { value: string; displayValue: string };

function typedRow(
	sysId: string,
	fields: Record<string, TypedCell>,
): ListRecord {
	return {
		sysId,
		fields: Object.fromEntries(
			Object.entries(fields).map(([k, v]) => [
				k,
				typeof v === "string" ? { value: v, displayValue: v } : v,
			]),
		),
	};
}

const ref = (value: string, displayValue: string) => ({ value, displayValue });

export const typedListColumns: NowListColumn[] = [
	{ field: "number", label: "Number · string", internalType: "string" },
	{ field: "active", label: "Active · boolean", internalType: "boolean" },
	{
		field: "reassignment_count",
		label: "Reassigned · integer",
		internalType: "integer",
	},
	{
		field: "opened_at",
		label: "Opened · glide_date_time",
		internalType: "glide_date_time",
	},
	{ field: "category", label: "Category · choice", internalType: "choice" },
	{
		field: "caller_id",
		label: "Caller · reference",
		internalType: "reference",
	},
	{ field: "description", label: "Description · html", internalType: "html" },
	{
		field: "close_notes",
		label: "Close notes · string_clob",
		internalType: "string_clob",
	},
	{ field: "script", label: "Script · script", internalType: "script" },
	{
		field: "sys_class_name",
		label: "Class · sys_class_name",
		internalType: "sys_class_name",
	},
	{
		field: "phone",
		label: "Phone · string_numeric",
		internalType: "string_numeric",
	},
	{
		field: "path",
		label: "Path · composite_field",
		internalType: "composite_field",
	},
	{ field: "tags", label: "Tags · related_tags", internalType: "related_tags" },
];

export const typedListRecords: ListRecord[] = [
	typedRow("t1", {
		number: "INC0020001",
		active: "true",
		reassignment_count: "0",
		opened_at: "2026-12-01 09:15:00",
		category: ref("network", "Network"),
		caller_id: ref("6816f79cc0a8016401c5a33be04be441", "Abel Tuter"),
		description: "<p>VPN <b>drops</b> every few minutes</p>",
		close_notes: "Restarted the VPN concentrator.",
		script: "gs.info('vpn');",
		sys_class_name: "incident",
		phone: "5550101",
		path: "incident.short_description",
		tags: "vpn",
	}),
	typedRow("t2", {
		number: "INC0020002",
		active: "false",
		reassignment_count: "2",
		opened_at: "2026-11-20 14:02:00",
		category: ref("hardware", "Hardware"),
		caller_id: ref("62826bf03710200044e0bfc8bcbe5df1", "Beth Anglin"),
		description: "<p>Printer on 3rd floor jammed</p>",
		close_notes: "",
		script: "",
		sys_class_name: "incident",
		phone: "5550102",
		path: "incident.cmdb_ci",
		tags: "",
	}),
	typedRow("t3", {
		number: "PRB0020003",
		active: "true",
		reassignment_count: "5",
		opened_at: "2026-10-05 08:30:00",
		category: ref("software", "Software"),
		caller_id: ref("5137153cc611227c000bbd1bd8cd2005", "Fred Luddy"),
		description: "<p>Email server is down</p>",
		close_notes: "Patched the mail relay.",
		script: "current.state = 6;",
		sys_class_name: "problem",
		phone: "5550199",
		path: "problem.short_description",
		tags: "email",
	}),
	typedRow("t4", {
		number: "INC0020004",
		active: "false",
		reassignment_count: "",
		opened_at: "",
		category: ref("", ""),
		caller_id: ref("", ""),
		description: "",
		close_notes: "No fix needed.",
		script: "",
		sys_class_name: "incident",
		phone: "",
		path: "",
		tags: "email",
	}),
];
