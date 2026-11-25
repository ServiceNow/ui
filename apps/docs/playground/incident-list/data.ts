import type { ListRecord } from "@servicenow/nui-react";

const summaries = [
	"Email is down",
	"VPN drops every few minutes",
	"Printer on 3rd floor jammed",
	"Laptop won't boot after update",
	"Request for new monitor",
	"Can't access the HR portal",
	"Outlook keeps asking for a password",
	"Wi-Fi is slow in building B",
	"Badge reader rejects my card",
	"Shared drive is read-only",
	"Teams calls drop after a minute",
	"Need access to the finance dashboard",
];
const priorities = ["1 - Critical", "2 - High", "3 - Moderate", "4 - Low"];
const states = ["New", "In progress", "On hold", "Resolved"];
const people = [
	"Abel Tuter",
	"Beth Anglin",
	"Fred Luddy",
	"Charlie Whitherspoon",
	"Don Goodliffe",
];
const groups = ["Network", "Service Desk", "Hardware", "Database"];

/** Deterministic, so every reload shows the same rows. */
function pick<T>(list: T[], seed: number): T {
	return list[(seed * 7919) % list.length];
}

const field = (value: string, displayValue = value) => ({
	value,
	displayValue,
});

export const records: ListRecord[] = Array.from({ length: 60 }, (_, i) => {
	const priority = pick(priorities, i + 3);
	const opened = new Date(Date.UTC(2026, 9, 1 + (i % 28), 8 + (i % 9)));
	return {
		sysId: `inc-${i + 1}`,
		fields: {
			number: field(`INC00${String(10001 + i)}`),
			short_description: field(pick(summaries, i)),
			priority: field(priority[0], priority),
			state: field(pick(states, i + 1)),
			assigned_to: field(pick(people, i + 2)),
			assignment_group: field(pick(groups, i + 5)),
			opened_at: field(opened.toISOString(), opened.toLocaleDateString()),
		},
	};
});
