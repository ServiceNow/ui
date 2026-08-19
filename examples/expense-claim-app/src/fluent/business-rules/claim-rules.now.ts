/**
 * Business rules covering every server-side outcome `<NowForm>` handles, plus
 * the ones it documents as unreachable.
 *
 * Most are armed by the **Justification** starting with a marker, so an ordinary
 * claim is untouched and one demo case can't interfere with another. `order:
 * 1000` puts the `before` rules behind anything else on the table; the async
 * rule uses `priority` (100, the platform default) and runs in its own
 * transaction after the write commits, so it isn't competing for order.
 *
 * `deriveReimbursable` is the exception — it has no marker, because a derived
 * field that only sometimes derives would be a strange thing to demo.
 */
import "@servicenow/sdk/global";
import { BusinessRule } from "@servicenow/sdk/core";
import {
	addSessionMessage,
	deriveReimbursable,
	hideSensitiveClaims,
	normalizeClaim,
	rejectWithFieldError,
	stampAudit,
} from "../../server/business-rules/claim-rules";

const TABLE = "x_1234_expense_claim";

/* ─── supported: the form reports these ─── */

/**
 * Always on. Recalculates `reimbursable` from `amount`, so every save has a
 * server-derived field in the response. The form must stay quiet about it: the
 * user didn't type it, so it is not discarded input.
 */
BusinessRule({
	$id: Now.ID["br-derive-reimbursable"],
	name: "Claim — derive reimbursable",
	table: TABLE,
	when: "before",
	action: ["insert", "update"],
	order: 100,
	script: deriveReimbursable,
});

/**
 * `BLOCK` — the save is rejected outright.
 *
 * The server answers `403` with the reason in the body. The form shows that
 * reason instead of the transport's status line and keeps the user's edits,
 * because a rejected write is not followed by a reload.
 *
 * Declarative rather than `current.setAbortAction()` in script: from a scoped
 * app the scripted call can return without error while the write commits anyway,
 * so scripting this would silently stop it blocking.
 */
BusinessRule({
	$id: Now.ID["br-block-update"],
	name: "Claim — block save",
	table: TABLE,
	when: "before",
	action: ["update"],
	filterCondition: "justificationSTARTSWITHBLOCK",
	order: 1000,
	abortAction: true,
	addMessage: true,
	message: "demo: this claim is locked and may not be saved",
});

/** `NODELETE` — same envelope as a blocked save, so the row stays on screen. */
BusinessRule({
	$id: Now.ID["br-block-delete"],
	name: "Claim — block delete",
	table: TABLE,
	when: "before",
	action: ["delete"],
	filterCondition: "justificationSTARTSWITHNODELETE",
	order: 1000,
	abortAction: true,
	addMessage: true,
	message: "demo: an approved claim may not be deleted",
});

/**
 * `REWRITE` — the save succeeds, but not as submitted.
 *
 * The dangerous case, because it answers `200`: a form that trusts the status
 * closes over input the server threw away. Caught by comparing what was sent
 * against the record the response echoes back.
 */
BusinessRule({
	$id: Now.ID["br-rewrite"],
	name: "Claim — rewrite submitted values",
	table: TABLE,
	when: "before",
	action: ["insert", "update"],
	filterCondition: "justificationSTARTSWITHREWRITE",
	order: 1000,
	script: normalizeClaim,
});

/* ─── documented limits: the form cannot report these ─── */

/**
 * `FIELDERR` — a rule's per-field `setError`, alongside an abort.
 *
 * The abort **is** reported. The field-level message is not: the write API reads
 * `GlideElement.getError()` before `record.update()` runs, so the rule's call
 * comes too late. Confirmed on a global table and a scoped one.
 */
BusinessRule({
	$id: Now.ID["br-field-error"],
	name: "Claim — setError plus abort (limit)",
	table: TABLE,
	when: "before",
	action: ["update"],
	filterCondition: "justificationSTARTSWITHFIELDERR",
	order: 1000,
	script: rejectWithFieldError,
});

/**
 * `SESSIONMSG` — `gs.addInfoMessage` on a **successful** save.
 *
 * The message is real and survives in the session, but no GraphQL query or
 * `/api/now/ui` endpoint drains it, so the form has no way to read it. Check
 * the platform UI after saving to see it was genuinely produced.
 */
BusinessRule({
	$id: Now.ID["br-session-message"],
	name: "Claim — session message on success (limit)",
	table: TABLE,
	when: "after",
	action: ["update"],
	filterCondition: "justificationSTARTSWITHSESSIONMSG",
	order: 1000,
	script: addSessionMessage,
});

/**
 * `ASYNC` — the record changes after the response was sent.
 *
 * Runs in its own transaction once the write has committed, so its value cannot
 * be in the response the client already has, and there is no push channel. The
 * form is legitimately stale until something re-reads.
 */
BusinessRule({
	$id: Now.ID["br-async-stamp"],
	name: "Claim — async stamp (limit)",
	table: TABLE,
	when: "async",
	action: ["insert", "update"],
	filterCondition: "justificationSTARTSWITHASYNC",
	priority: 100,
	script: stampAudit,
});

/**
 * A query rule hiding rows from non-reviewers.
 *
 * Unmarked, because a query rule filters reads rather than reacting to a save.
 * The page and the total come back smaller with no flag, which is why `<NowList>`
 * documents both as "what this user may see" — a hidden row is often still
 * readable by sys_id.
 */
BusinessRule({
	$id: Now.ID["br-query-filter"],
	name: "Claim — hide training claims from non-reviewers (limit)",
	table: TABLE,
	// A query rule is a `before` rule on the `query` operation — it rewrites the
	// query before the read runs, rather than reacting to a write.
	when: "before",
	action: ["query"],
	order: 1000,
	script: hideSensitiveClaims,
});
