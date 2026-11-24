"use client";

/**
 * Stand-ins for examples that fetch from an instance, which this site lacks.
 * They render the same components on Storybook's sample data
 * (packages/react/.storybook/static-examples.tsx). scripts/sync-docs.mjs maps
 * examples to them through `standIns`.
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
