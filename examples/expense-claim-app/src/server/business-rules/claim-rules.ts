/**
 * Scripts for the expense-claim demo rules. See
 * `src/fluent/business-rules/claim-rules.now.ts` for what each case
 * demonstrates and how to trigger it.
 */
import { GlideDateTime, GlideRecord, gs } from "@servicenow/glide";

type Claim = GlideRecord<"x_1234_expense_claim">;

/**
 * Recomputes `reimbursable` from `amount` on every save. The user never edits
 * this field, so the form must not report it as input the server discarded —
 * the `baseline` comparison is what keeps it quiet.
 */
export function deriveReimbursable(current: Claim): void {
	const amount = Number(current.getValue("amount") ?? 0);
	const category = String(current.getValue("category") ?? "");
	// Meals reimburse at 50%, everything else in full.
	const rate = category === "meals" ? 0.5 : 1;
	current.setValue(
		"reimbursable",
		String(Math.round(amount * rate * 100) / 100),
	);
}

/**
 * Rewrites what was submitted: normalizes the justification and forces the
 * category. Both are fields a user types into, which is what makes this the
 * "saved, but not as submitted" case.
 */
export function normalizeClaim(current: Claim): void {
	current.setValue(
		"justification",
		`Rewritten by a before rule at ${new GlideDateTime().getDisplayValue()}`,
	);
	current.setValue("category", "equipment");
}

/**
 * Runs after the transaction commits, so this value cannot be in the response
 * the client already received — there is no push channel to announce it either.
 */
export function stampAudit(current: Claim): void {
	const row = new GlideRecord<"x_1234_expense_claim">("x_1234_expense_claim");
	if (!row.get(current.getUniqueValue())) return;
	row.setValue(
		"justification",
		`Stamped by an async rule at ${new GlideDateTime().getDisplayValue()}`,
	);
	row.update();
}

/**
 * A per-field `setError` plus an abort. The abort is reported; the field-level
 * message is not — the write API reads `GlideElement.getError()` before
 * `record.update()` runs, so the rule's call comes too late to be seen.
 */
export function rejectWithFieldError(current: Claim): void {
	current.amount.setError("Amount exceeds your approval limit");
	current.setAbortAction(true);
}

/**
 * `gs.addInfoMessage` on a save that succeeds. The message survives in the
 * session — a classic page render would drain it — but no GraphQL query or
 * `/api/now/ui` endpoint returns it, so the form never sees it.
 */
export function addSessionMessage(current: Claim): void {
	gs.addInfoMessage(
		`Claim ${current.getValue("number")} was saved (session message — not reachable from the form).`,
	);
}

/**
 * A query rule: hides rows from anyone without the reviewer role. The list and
 * its total simply come back smaller, with no flag saying rows were withheld.
 */
export function hideSensitiveClaims(current: Claim): void {
	if (gs.hasRole("x_1234_expense.reviewer")) return;
	current.addQuery("category", "!=", "training");
}
