/**
 * Static fixtures for Storybook stories.
 *
 * Mirrors every preset from examples/playground-app/src/client/presets.ts,
 * restricted to offline-renderable (schema-mode) forms and data-mode lists.
 * Table-mode presets are adapted to schema mode using the same schema/ui/data.
 */

import type { ListRecord, UISchema } from "@servicenow/core-components";
import type { JSONSchema7 } from "json-schema";
import type { NowListColumn } from "../components/NowList";

/* ─────────────────────────────────────────────────────────────────────────
 * NowSchemaForm — schema-mode fixtures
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
 * Used by: Default, Schema filtered, UI overrides, Custom render,
 *          Intercept submit presets (all were table-mode in the POC —
 *          rendered here in schema mode with the same data).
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

/* ── Kitchen sink ──────────────────────────────────────────────────────────
 * Exercises every widget type the form knows how to render.
 * ───────────────────────────────────────────────────────────────────────── */

const kitchenSink: FormFixture = {
	label: "Kitchen sink (all widgets)",
	schema: {
		type: "object",
		properties: {
			short_description: {
				type: "string",
				title: "Short description",
				maxLength: 160,
			},
			description: {
				type: "string",
				title: "Description",
				description: "Rendered as textarea via UI Schema",
				maxLength: 4000,
			},
			active: { type: "boolean", title: "Active" },
			priority_count: {
				type: "integer",
				title: "Priority order",
				minimum: 0,
				maximum: 10,
			},
			risk_score: {
				type: "number",
				title: "Risk score",
				description: "Decimal allowed",
				minimum: 0,
				maximum: 100,
			},
			state: {
				type: "string",
				title: "State (select)",
				oneOf: [
					{ const: "1", title: "New" },
					{ const: "2", title: "In Progress" },
					{ const: "6", title: "Resolved" },
					{ const: "7", title: "Closed" },
				],
			},
			priority: {
				type: "string",
				title: "Priority (radio)",
				oneOf: [
					{ const: "1", title: "1 - Critical" },
					{ const: "2", title: "2 - High" },
					{ const: "3", title: "3 - Moderate" },
					{ const: "4", title: "4 - Low" },
				],
			},
			opened_at: { type: "string", format: "date-time", title: "Opened at" },
			due_date: { type: "string", format: "date", title: "Due date" },
			email: { type: "string", format: "email", title: "Contact email" },
			homepage: { type: "string", format: "uri", title: "Homepage" },
			api_token: { type: "string", title: "API token (password)" },
			assigned_to: {
				type: "string",
				title: "Assigned to (reference)",
				"x-snc-reference": { table: "sys_user", displayField: "name" },
			},
			unknown_type: {
				type: "string",
				format: "binary",
				title: "Unknown format (fallback)",
			},
		},
		required: ["short_description"],
	} as JSONSchema7,
	ui: {
		fields: {
			description: {
				"ui:widget": "textarea",
				"ui:placeholder": "Type some details…",
				"ui:options": { rows: 5 },
			},
			priority: { "ui:widget": "radio" },
			api_token: { "ui:widget": "password" },
		},
		layout: {
			sections: [
				{
					sysId: "incident-overview",
					caption: "",
					captionDisplay: "Incident",
					rows: [
						[{ fields: ["short_description"] }, { fields: ["state"] }],
						[{ fields: ["description"] }],
						[
							{ fields: ["priority"] },
							{ fields: ["priority_count", "risk_score"] },
						],
					],
				},
				{
					sysId: "incident-people",
					caption: "",
					captionDisplay: "People & timing",
					rows: [
						[{ fields: ["email"] }, { fields: ["assigned_to"] }],
						[{ fields: ["opened_at"] }, { fields: ["due_date"] }],
					],
				},
				{
					sysId: "incident-misc",
					caption: "",
					captionDisplay: "Misc",
					rows: [
						[
							{ fields: ["homepage", "api_token"] },
							{ fields: ["active", "unknown_type"] },
						],
					],
				},
			],
		},
	},
	data: {
		short_description: "Email is down",
		description: "",
		active: true,
		priority_count: 3,
		risk_score: 7.5,
		state: "2",
		priority: "2",
		opened_at: "2026-06-01T09:30:00",
		due_date: "2026-06-15",
		email: "admin@example.com",
		homepage: "https://example.com",
		api_token: "",
		assigned_to: "62826bf03710200044e0bfc8bcbe5df1",
		unknown_type: "(binary data)",
	},
};

/** Blank schema — the "start from scratch" baseline. */
const empty: FormFixture = {
	label: "Empty (start from scratch)",
	schema: { type: "object", properties: {} } as JSONSchema7,
	ui: { fields: {} },
	data: {},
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
	kitchenSink,
	byoSchema,
	empty,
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
