import {
	Badge,
	type BadgeTone,
	Button,
	type ListRecord,
	NowForm,
	NowList,
	type NowListColumn,
} from "@servicenow/react-components";
import { useCallback, useEffect, useState } from "react";
import "./app.css";

/**
 * Expense Claims — a demo of what `<NowForm>` does when the *server* rejects or
 * rewrites a save, rather than when the user's input is invalid.
 *
 * Both views are table mode, so the whole write path is the library's: `<NowList>`
 * fetches its own rows, and `<NowForm>` loads the record, saves through
 * `saveRecord`, reports a rejected or partly-kept write, and re-reads afterwards.
 * There is no hand-rolled persistence here to get in the way of the demo.
 *
 * Routing is a single `?sys_id=` query param on the UI page's own URL: absent is
 * the list, a sys_id is that record's form, and `-1` is a new claim. Navigation
 * goes through `pushState`, so Back and Forward work and any view can be linked
 * to directly.
 */

const TABLE = "x_1234_expense_claim";
const NEW = "-1";

/** Read the current view out of the URL — the single source of truth. */
function sysIdFromUrl(): string | null {
	return new URLSearchParams(window.location.search).get("sys_id");
}

const STATUS_TONES: Record<string, BadgeTone> = {
	Draft: "neutral",
	Submitted: "accent",
	Approved: "positive",
	Rejected: "negative",
	Paid: "positive",
};

const CATEGORY_TONES: Record<string, BadgeTone> = {
	Travel: "accent",
	Meals: "caution",
	Lodging: "neutral",
	Equipment: "neutral",
	Training: "positive",
};

/** A column whose display value renders as a tone-coded badge. */
function badgeColumn(
	field: string,
	label: string,
	tones: Record<string, BadgeTone>,
): NowListColumn {
	return {
		field,
		label,
		render: (record: ListRecord) => {
			const display = record.fields[field]?.displayValue ?? "";
			return display ? (
				<Badge tone={tones[display] ?? "neutral"}>{display}</Badge>
			) : null;
		},
	};
}

const COLUMNS: NowListColumn[] = [
	{ field: "number", label: "Number" },
	{ field: "employee", label: "Employee" },
	badgeColumn("category", "Category", CATEGORY_TONES),
	// Right-aligned so the column reads as money rather than as text.
	{ field: "amount", label: "Amount", align: "end" },
	badgeColumn("status", "Status", STATUS_TONES),
	{ field: "spent_on", label: "Spent on" },
	{ field: "justification", label: "Justification" },
];

export default function App() {
	const [sysId, setSysId] = useState<string | null>(sysIdFromUrl);
	// Off by default, matching the prop: the server's raw text names the business
	// rule and its sys_id, which is for developers rather than end users.
	const [showDetail, setShowDetail] = useState(false);

	// The URL owns the view, so Back and Forward have to move it. Without this a
	// pushState navigation would be one-way.
	useEffect(() => {
		const onPop = () => setSysId(sysIdFromUrl());
		window.addEventListener("popstate", onPop);
		return () => window.removeEventListener("popstate", onPop);
	}, []);

	const go = useCallback((next: string | null) => {
		const url = new URL(window.location.href);
		if (next === null) url.searchParams.delete("sys_id");
		else url.searchParams.set("sys_id", next);
		window.history.pushState(null, "", url);
		setSysId(next);
	}, []);

	return (
		<div className="ec">
			<header className="ec__header">
				<div>
					<h1 className="ec__title">Expense Claims</h1>
					<p className="ec__subtitle">
						Server-side business rule and ACL outcomes in{" "}
						<code>&lt;NowForm&gt;</code>
					</p>
				</div>
				<div className="ec__header-actions">
					<label className="ec__toggle">
						<input
							type="checkbox"
							checked={showDetail}
							onChange={(e) => setShowDetail(e.target.checked)}
						/>
						Show server detail
					</label>
					{sysId === null ? (
						<Button onClick={() => go(NEW)}>+ New claim</Button>
					) : (
						<Button variant="secondary" onClick={() => go(null)}>
							← All claims
						</Button>
					)}
				</div>
			</header>

			<main className="ec__main">
				{sysId === null ? (
					<NowList
						table={TABLE}
						columns={COLUMNS}
						defaultLimit={10}
						onRowClick={(record) => go(record.sysId)}
					/>
				) : (
					<div className="ec__form">
						<NowForm
							// Remount on navigation between records, so the form loads the
							// new sys_id instead of reusing the previous record's state.
							key={sysId}
							table={TABLE}
							sysId={sysId === NEW ? undefined : sysId}
							showServerDetail={showDetail}
							deletable={sysId !== NEW}
							submitLabel={sysId === NEW ? "Create" : "Save"}
							onCancel={() => go(null)}
							// The row exists once created, so switch the URL to it rather
							// than staying on a form that would insert a second record.
							onCreated={(created) => go(created)}
							onDeleted={() => go(null)}
						/>
					</div>
				)}
			</main>
		</div>
	);
}
