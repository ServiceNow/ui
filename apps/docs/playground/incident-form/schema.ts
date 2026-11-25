import type { NowFormSchemaProps, UISchema } from "@servicenow/nui-react";

type Schema = NowFormSchemaProps["schema"];

export const RESOLVED = "6";

export const subcategories: Record<string, { const: string; title: string }[]> =
	{
		network: [
			{ const: "vpn", title: "VPN" },
			{ const: "wifi", title: "Wireless" },
			{ const: "dns", title: "DNS" },
		],
		hardware: [
			{ const: "laptop", title: "Laptop" },
			{ const: "monitor", title: "Monitor" },
			{ const: "printer", title: "Printer" },
		],
		software: [
			{ const: "email", title: "Email" },
			{ const: "os", title: "Operating system" },
		],
	};

const levels = [
	{ const: "1", title: "High" },
	{ const: "2", title: "Medium" },
	{ const: "3", title: "Low" },
];

/** Builds the schema for the current values: subcategory choices follow
 * the category, and resolution fields are mandatory once resolved. */
export function incidentSchema(data: Record<string, unknown>): Schema {
	const category = String(data.category ?? "");
	return {
		type: "object",
		required: [
			"caller",
			"short_description",
			...(data.state === RESOLVED ? ["close_code", "close_notes"] : []),
		],
		properties: {
			number: { type: "string", title: "Number" },
			caller: { type: "string", title: "Caller", maxLength: 80 },
			category: {
				type: "string",
				title: "Category",
				oneOf: [
					{ const: "network", title: "Network" },
					{ const: "hardware", title: "Hardware" },
					{ const: "software", title: "Software" },
				],
			},
			subcategory: {
				type: "string",
				title: "Subcategory",
				oneOf: [
					{ const: "", title: "-- None --" },
					...(subcategories[category] ?? []),
				],
			},
			state: {
				type: "string",
				title: "State",
				oneOf: [
					{ const: "1", title: "New" },
					{ const: "2", title: "In progress" },
					{ const: "3", title: "On hold" },
					{ const: RESOLVED, title: "Resolved" },
				],
			},
			impact: { type: "string", title: "Impact", oneOf: levels },
			urgency: { type: "string", title: "Urgency", oneOf: levels },
			priority: { type: "string", title: "Priority" },
			due_date: { type: "string", format: "date", title: "Due date" },
			vip: {
				type: "boolean",
				title: "VIP caller",
				description: "Routes the incident to the priority queue",
			},
			short_description: {
				type: "string",
				title: "Short description",
				maxLength: 160,
			},
			description: { type: "string", title: "Description" },
			close_code: {
				type: "string",
				title: "Resolution code",
				oneOf: [
					{ const: "", title: "-- None --" },
					{ const: "solved", title: "Solved (permanently)" },
					{ const: "workaround", title: "Solved (workaround)" },
					{ const: "duplicate", title: "Duplicate" },
				],
			},
			close_notes: { type: "string", title: "Resolution notes" },
		},
	};
}

export function incidentUi(data: Record<string, unknown>): UISchema {
	const resolved = data.state === RESOLVED;
	return {
		fields: {
			number: { "ui:readonly": true },
			priority: {
				"ui:readonly": true,
				"ui:help": "Set from impact and urgency.",
			},
			impact: { "ui:widget": "segmented" },
			urgency: { "ui:widget": "segmented" },
			description: { "ui:widget": "textarea", "ui:options": { rows: 4 } },
			close_notes: { "ui:widget": "textarea", "ui:options": { rows: 3 } },
		},
		layout: {
			sections: [
				{
					sysId: "details",
					caption: "",
					captionDisplay: "Details",
					rows: [
						[
							{
								fields: ["number", "caller", "category", "subcategory", "vip"],
							},
							{
								fields: ["state", "impact", "urgency", "priority", "due_date"],
							},
						],
						[{ fields: ["short_description", "description"] }],
					],
				},
				...(resolved
					? [
							{
								sysId: "resolution",
								caption: "resolution",
								captionDisplay: "Resolution",
								rows: [[{ fields: ["close_code", "close_notes"] }]],
							},
						]
					: []),
			],
		},
	};
}

/** Priority is impact × urgency, as on the incident table. */
export function priorityOf(impact: unknown, urgency: unknown): string {
	const score = Number(impact || 3) + Number(urgency || 3);
	if (score <= 2) return "1 - Critical";
	if (score === 3) return "2 - High";
	if (score === 4) return "3 - Moderate";
	return "4 - Low";
}
