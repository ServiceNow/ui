/**
 * Demo rows, so the list has something in it on first install.
 *
 * One record per case, armed by the marker at the start of `justification` — the
 * demo script walks them in order. `installMethod: 'demo'` keeps them out of a
 * plain install.
 *
 * Every displayed field is set explicitly, including ones the table gives a
 * default: `Record` writes the row directly, so it applies neither platform
 * defaults nor business rules. That's why `number` is spelled out rather than
 * left to `autoNumber`, and why `reimbursable` carries the value the derive rule
 * would have produced (`amount`, halved for meals).
 *
 * The numbers here occupy EXP0001001–EXP0001008, so the table's `autoNumber`
 * counter starts at 1009 — otherwise the first claim created through the form
 * would collide with a seeded one.
 *
 * `employee` is the stock System Administrator sys_id, which exists on every
 * instance. Who the employee is doesn't matter to any of the cases; reassign one
 * in the form if you want to show the reference picker.
 */
import "@servicenow/sdk/global";
import { Record } from "@servicenow/sdk/core";

const EMPLOYEE = "6816f79cc0a8016401c5a33be04be441";
const TABLE = "x_1234_expense_claim";

/** Nothing special — proves the rules don't touch ordinary claims. */
Record({
	$id: Now.ID["seed-ordinary"],
	table: TABLE,
	$meta: { installMethod: "demo" },
	data: {
		number: "EXP0001001",
		employee: EMPLOYEE,
		category: "travel",
		amount: 420.75,
		reimbursable: 420.75,
		status: "submitted",
		approved: false,
		spent_on: "2026-08-04",
		submitted_at: "2026-08-05 09:15:00",
		receipt_url: "https://example.com/receipts/rail-fare",
		justification: "Rail fare to the Munich office for the Q3 review.",
	},
});

Record({
	$id: Now.ID["seed-block"],
	table: TABLE,
	$meta: { installMethod: "demo" },
	data: {
		number: "EXP0001002",
		employee: EMPLOYEE,
		category: "lodging",
		amount: 1250.5,
		reimbursable: 1250.5,
		status: "approved",
		approved: true,
		spent_on: "2026-08-06",
		submitted_at: "2026-08-07 18:40:00",
		receipt_url: "https://example.com/receipts/hotel",
		justification: "BLOCK — a rule refuses every save on this claim.",
	},
});

Record({
	$id: Now.ID["seed-nodelete"],
	table: TABLE,
	$meta: { installMethod: "demo" },
	data: {
		number: "EXP0001003",
		employee: EMPLOYEE,
		category: "equipment",
		amount: 899,
		reimbursable: 899,
		status: "paid",
		approved: true,
		spent_on: "2026-07-28",
		submitted_at: "2026-07-29 11:05:00",
		justification: "NODELETE — a rule refuses the delete on this claim.",
	},
});

Record({
	$id: Now.ID["seed-rewrite"],
	table: TABLE,
	$meta: { installMethod: "demo" },
	data: {
		number: "EXP0001004",
		employee: EMPLOYEE,
		category: "meals",
		amount: 64.2,
		// Meals reimburse at 50% — what the derive rule computes.
		reimbursable: 32.1,
		status: "submitted",
		approved: false,
		spent_on: "2026-08-11",
		submitted_at: "2026-08-11 20:02:00",
		justification: "REWRITE — a rule replaces what you type on this claim.",
	},
});

Record({
	$id: Now.ID["seed-field-error"],
	table: TABLE,
	$meta: { installMethod: "demo" },
	data: {
		number: "EXP0001005",
		employee: EMPLOYEE,
		category: "training",
		amount: 3400,
		reimbursable: 3400,
		status: "submitted",
		approved: false,
		spent_on: "2026-08-12",
		submitted_at: "2026-08-12 08:30:00",
		justification: "FIELDERR — a rule calls setError and aborts. Limit case.",
	},
});

Record({
	$id: Now.ID["seed-session-message"],
	table: TABLE,
	$meta: { installMethod: "demo" },
	data: {
		number: "EXP0001006",
		employee: EMPLOYEE,
		category: "meals",
		amount: 38.4,
		reimbursable: 19.2,
		status: "submitted",
		approved: false,
		spent_on: "2026-08-13",
		submitted_at: "2026-08-13 13:12:00",
		justification: "SESSIONMSG — gs.addInfoMessage on success. Limit case.",
	},
});

Record({
	$id: Now.ID["seed-async"],
	table: TABLE,
	$meta: { installMethod: "demo" },
	data: {
		number: "EXP0001007",
		employee: EMPLOYEE,
		category: "travel",
		amount: 512.6,
		reimbursable: 512.6,
		status: "submitted",
		approved: false,
		spent_on: "2026-08-14",
		submitted_at: "2026-08-14 07:45:00",
		justification: "ASYNC — a rule writes after the response. Limit case.",
	},
});

/** `training` category, which the query rule hides from non-reviewers. */
Record({
	$id: Now.ID["seed-hidden"],
	table: TABLE,
	$meta: { installMethod: "demo" },
	data: {
		number: "EXP0001008",
		employee: EMPLOYEE,
		category: "training",
		amount: 1800,
		reimbursable: 1800,
		status: "approved",
		approved: true,
		spent_on: "2026-08-01",
		submitted_at: "2026-08-02 16:20:00",
		justification:
			"Certification course — hidden from non-reviewers by a query rule.",
	},
});
