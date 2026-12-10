"use client";

/**
 * Stand-ins for examples that fetch from an instance, which this site lacks.
 * NowForm and NowList run the example itself against the in-memory instance
 * of their playground template ("incident-form", "incident-list").
 * scripts/sync-docs.mjs maps examples to them through `standIns`.
 */
import IncidentForm from "../playground/incident-form/App";
import IncidentList from "../playground/incident-list/App";

const noticeStyle = {
	margin: "0 0 12px",
	fontSize: 13,
	color: "var(--ds-text-secondary)",
};

export function NowFormTablePreview() {
	return (
		<div style={{ width: "100%" }}>
			<p style={noticeStyle}>
				This site has no ServiceNow instance, so the preview runs the example in{" "}
				<strong>table mode</strong> against a mocked instance in the browser.
				The form loads the record and its layout from it, and Update saves to it
				and shows the message the save returns.
			</p>
			<IncidentForm />
		</div>
	);
}

export function NowListTablePreview() {
	return (
		<div style={{ width: "100%" }}>
			<p style={noticeStyle}>
				This site has no ServiceNow instance, so the preview runs the example in{" "}
				<strong>table mode</strong> against a mocked instance in the browser.
				Paging, sorting, filtering, and grouping go through it as requests, the
				way they would reach the platform.
			</p>
			<IncidentList />
		</div>
	);
}
