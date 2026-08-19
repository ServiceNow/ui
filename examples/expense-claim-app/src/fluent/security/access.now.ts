/**
 * Security for the demo table.
 *
 * The point of the ACL cases is that a denial reaches the user as "You don't have
 * permission to make this change." rather than a bare `403`. Getting there needs
 * care, because a *blanket* write-denying ACL never produces that error: the
 * platform reports every field as read-only in the form layout, the form
 * correctly renders them read-only, and the user can't submit anything to be
 * refused. Read-only is the honest outcome there — not an error.
 *
 * So base write access is granted to any authenticated user, and the role gates
 * two things that surface differently:
 *
 *   - **delete** requires the role. Nothing about the form layout depends on
 *     delete access, so the button is live and the refusal happens server-side.
 *     This is the case that produces `kind: 'acl'`.
 *   - **`amount` over 1000** requires the role, as a script ACL. Measured
 *     behaviour: the script is evaluated against the **stored** value, so it
 *     surfaces as the field rendering read-only once a claim is over the limit —
 *     it does *not* refuse a submit that raises it past the limit. Verified by
 *     saving 5000 as a non-reviewer: the write succeeded and the field was
 *     read-only on the next load.
 *
 * That asymmetry is the useful lesson, not a defect: an ACL whose decision depends
 * only on data present at form load can never produce a save-time error, because
 * the same evaluation renders the field read-only first. A save-time `kind: 'acl'`
 * needs a decision the form could not have pre-computed — a different operation
 * (delete), or record state that changed after the form was loaded.
 *
 * `adminOverrides` is left on throughout, so an admin passes and the denial is
 * demoed by impersonating a user without the role — which is how ACLs are
 * normally written.
 */
import "@servicenow/sdk/global";
import { Acl, Role } from "@servicenow/sdk/core";

const TABLE = "x_1234_expense_claim";

export const reviewer = Role({
	name: "x_1234_expense.reviewer",
	description:
		"May delete a claim and raise an amount past the 1000 limit. Without it, both are refused by ACL.",
});

/** Any authenticated user may read the list. */
Acl({
	$id: Now.ID["acl-claim-read"],
	type: "record",
	operation: "read",
	table: TABLE,
	securityAttribute: "user_is_authenticated",
	description: "Any authenticated user can read expense claims.",
});

/**
 * Write is open, deliberately. Requiring a role here would gray the whole form
 * for everyone without it, which is correct behaviour but demos nothing — the
 * refusal has to be reachable from an editable form.
 */
Acl({
	$id: Now.ID["acl-claim-write"],
	type: "record",
	operation: "write",
	table: TABLE,
	securityAttribute: "user_is_authenticated",
	description: "Any authenticated user can edit a claim; see the amount ACL.",
});

Acl({
	$id: Now.ID["acl-claim-create"],
	type: "record",
	operation: "create",
	table: TABLE,
	securityAttribute: "user_is_authenticated",
	description: "Any authenticated user can raise a claim.",
});

/**
 * Delete needs the role — the cleanest ACL denial to demo. The form's Delete
 * button doesn't consult delete access, so a non-reviewer can press it and the
 * server refuses, exactly like a rule aborting the delete but with `kind: 'acl'`.
 */
Acl({
	$id: Now.ID["acl-claim-delete"],
	type: "record",
	operation: "delete",
	table: TABLE,
	roles: [reviewer],
	description: "Only a reviewer may delete a claim.",
});

/**
 * Field-level write on `amount`, gated on the stored value.
 *
 * A claim over 1000 renders `amount` read-only for a non-reviewer. It does not
 * refuse a submit that *raises* the amount past the limit — the script is
 * evaluated against the stored value, so a claim at 420 is writable and the new
 * value is never tested. Demoed as the read-only case, which is what it is.
 */
Acl({
	$id: Now.ID["acl-claim-amount-write"],
	type: "record",
	operation: "write",
	table: TABLE,
	field: "amount",
	script:
		"answer = current.amount <= 1000 || gs.hasRole('x_1234_expense.reviewer');",
	description: "Raising an amount past 1000 needs the reviewer role.",
});
