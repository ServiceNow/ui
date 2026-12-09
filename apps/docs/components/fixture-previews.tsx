"use client";

/**
 * Stand-ins for examples that fetch from an instance, which this site lacks.
 * NowForm renders on Storybook's sample data
 * (packages/react/.storybook/static-examples.tsx). NowList runs the example
 * itself against the in-memory instance of the "incident-list" playground
 * template.
 * scripts/sync-docs.mjs maps examples to them through `standIns`.
 */
import { NowForm } from "@servicenow/ui-react/NowForm";
import { useState } from "react";
import { sysUserFixture } from "../../../packages/react/src/stories/fixtures";
import IncidentList from "../playground/incident-list/App";

const noticeStyle = {
	margin: "0 0 12px",
	fontSize: 13,
	color: "var(--ds-text-secondary)",
};

function SampleDataNotice({ mode }: { mode: string }) {
	return (
		<p style={noticeStyle}>
			This site has no ServiceNow instance, so the preview runs in{" "}
			<strong>{mode}</strong> on sample data. The Code tab shows the table-mode
			example, which works as written inside a now-sdk app.
		</p>
	);
}

export function NowFormFixturePreview() {
	const [data, setData] = useState<Record<string, unknown>>(
		sysUserFixture.data,
	);
	return (
		<div style={{ width: "100%" }}>
			<SampleDataNotice mode="schema mode" />
			<NowForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={setData}
				actions={{ submit: { label: "Update" } }}
			/>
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
