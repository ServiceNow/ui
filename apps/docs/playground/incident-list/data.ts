import type { ListRecord } from "@servicenow/ui-react";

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
const priorities = [
	{ value: "1", label: "1 - Critical" },
	{ value: "2", label: "2 - High" },
	{ value: "3", label: "3 - Moderate" },
	{ value: "4", label: "4 - Low" },
];
const states = [
	{ value: "1", label: "New" },
	{ value: "2", label: "In Progress" },
	{ value: "3", label: "On Hold" },
	{ value: "6", label: "Resolved" },
];
const people = [
	{ sysId: "user-abel", name: "Abel Tuter" },
	{ sysId: "user-beth", name: "Beth Anglin" },
	{ sysId: "user-fred", name: "Fred Luddy" },
	{ sysId: "user-charlie", name: "Charlie Whitherspoon" },
	{ sysId: "user-don", name: "Don Goodliffe" },
];

/** The choice lists, as the instance's `sys_choice` table holds them. */
export const choices: Record<string, { value: string; label: string }[]> = {
	priority: priorities,
	state: states,
};

/** Deterministic, so every reload shows the same rows. */
function pick<T>(list: T[], seed: number): T {
	return list[(seed * 7919) % list.length];
}

const pad = (n: number) => String(n).padStart(2, "0");

/** 64 incidents; the resolved ones are inactive, so `active=true` matches fewer. */
export const records: ListRecord[] = Array.from({ length: 64 }, (_, i) => {
	const priority = pick(priorities, i + 3);
	const state = pick(states, i + 1);
	const person = i % 9 === 4 ? undefined : pick(people, i + 2);
	const updated = `2026-11-${pad(30 - (i % 28))} ${pad(8 + (i % 10))}:${pad((i * 17) % 60)}:00`;
	const text = (value: string, displayValue = value) => ({
		value,
		displayValue,
	});
	return {
		sysId: `incident-${pad(i + 1)}`,
		className: "incident",
		fields: {
			number: text(`INC00100${pad(i + 1)}`),
			short_description: text(pick(summaries, i)),
			priority: text(priority.value, priority.label),
			state: text(state.value, state.label),
			active: text(state.value === "6" ? "false" : "true"),
			assigned_to: person
				? { value: person.sysId, displayValue: person.name, link: person.sysId }
				: text(""),
			sys_updated_on: text(updated),
		},
	};
});
