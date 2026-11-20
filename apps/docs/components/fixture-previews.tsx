"use client";

/**
 * Previews for the examples that need a ServiceNow instance. The NowForm and
 * NowList examples run in table mode and fetch from `/api/now/...`, and this
 * site has no instance behind it. These render the same components in
 * schema / data mode on the sample data Storybook uses for the same purpose
 * (packages/react/.storybook/static-examples.tsx). The Code tab still shows
 * the real table-mode example.
 *
 * scripts/sync-docs.mjs maps each example to one of these through `standIns`.
 */
import { NowForm } from "@servicenow/nui-react/NowForm";
import { NowList } from "@servicenow/nui-react/NowList";
import { useState } from "react";
import {
	listColumns,
	listRecords,
	sysUserFixture,
} from "../../../packages/react/src/stories/fixtures";

function SampleDataNotice({ mode }: { mode: string }) {
	return (
		<p
			style={{
				margin: "0 0 12px",
				fontSize: 13,
				color: "var(--ds-text-secondary)",
			}}
		>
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

export function NowListFixturePreview() {
	return (
		<div style={{ width: "100%" }}>
			<SampleDataNotice mode="data mode" />
			<NowList
				records={listRecords}
				columns={listColumns}
				caption="Open incidents"
			/>
		</div>
	);
}
