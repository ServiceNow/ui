/**
 * The demo's own table. Field types are picked to cover what `<NowForm>` has to
 * render *and* what the write path has to reconcile: a reference, a float, a
 * date, a date/time, choices, a boolean, a journal, and a value the server
 * derives.
 *
 * `allowWebServiceAccess` is on because the app reads and writes through
 * `/api/now/ui/glideRecord` and the Table API — without it those answer 403
 * regardless of the ACLs.
 */
import "@servicenow/sdk/global";
import {
	BooleanColumn,
	ChoiceColumn,
	DateColumn,
	DateTimeColumn,
	FloatColumn,
	GenericColumn,
	MultiLineTextColumn,
	ReferenceColumn,
	StringColumn,
	Table,
	UrlColumn,
} from "@servicenow/sdk/core";

export const x_1234_expense_claim = Table({
	name: "x_1234_expense_claim",
	label: "Expense Claim",
	display: "number",
	audit: true,
	allowWebServiceAccess: true,
	// Starts past the seeded rows (EXP0001001–EXP0001008), which set `number`
	// explicitly because `Record` applies no platform defaults. Without the gap
	// the first claim created through the form would reuse a seeded number.
	autoNumber: { prefix: "EXP", number: 1009, numberOfDigits: 7 },
	schema: {
		number: StringColumn({
			label: "Number",
			maxLength: 40,
			readOnly: true,
		}),
		employee: ReferenceColumn({
			label: "Employee",
			referenceTable: "sys_user",
			mandatory: true,
		}),
		category: ChoiceColumn({
			label: "Category",
			maxLength: 40,
			dropdown: "dropdown_without_none",
			choices: {
				travel: { label: "Travel", sequence: 1 },
				meals: { label: "Meals", sequence: 2 },
				lodging: { label: "Lodging", sequence: 3 },
				equipment: { label: "Equipment", sequence: 4 },
				training: { label: "Training", sequence: 5 },
			},
			default: "travel",
		}),
		/**
		 * The server stores its own canonical form: submit `"1250.50"` and it reads
		 * back `1250.5`. Verified on a `float` column — the trailing zero is
		 * stripped, not added.
		 */
		amount: FloatColumn({
			label: "Amount",
			scale: 2,
			mandatory: true,
		}),
		/**
		 * Derived — a before rule recomputes it from `amount`. The user never types
		 * it, so a change here must NOT read as discarded input. That is what the
		 * form's `baseline` comparison exists for.
		 */
		reimbursable: FloatColumn({
			label: "Reimbursable",
			scale: 2,
			readOnly: true,
		}),
		status: ChoiceColumn({
			label: "Status",
			maxLength: 40,
			dropdown: "dropdown_without_none",
			choices: {
				draft: { label: "Draft", sequence: 1 },
				submitted: { label: "Submitted", sequence: 2 },
				approved: { label: "Approved", sequence: 3 },
				rejected: { label: "Rejected", sequence: 4 },
				paid: { label: "Paid", sequence: 5 },
			},
			default: "draft",
		}),
		spent_on: DateColumn({ label: "Spent on" }),
		/**
		 * The datetime widget submits `2026-08-19T10:30`; the server stores
		 * `2026-08-19 10:30:00`. Same value, different text.
		 */
		submitted_at: DateTimeColumn({ label: "Submitted at" }),
		approved: BooleanColumn({ label: "Approved", default: false }),
		receipt_url: UrlColumn({ label: "Receipt", maxLength: 1024 }),
		justification: MultiLineTextColumn({
			label: "Justification",
			maxLength: 4000,
		}),
		/**
		 * Journal input: the write succeeds but the column reads back empty — the
		 * text lands in `sys_journal_field`. The form excludes journal fields from
		 * the comparison for exactly this reason.
		 */
		review_notes: GenericColumn({
			columnType: "journal_input",
			label: "Review notes",
			maxLength: 4000,
		}),
	},
});
