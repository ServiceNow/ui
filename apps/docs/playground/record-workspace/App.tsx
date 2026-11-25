import {
	Badge,
	Heading,
	type ListRecord,
	NotificationMessage,
	NowForm,
	NowList,
} from "@servicenow/nui-react";
import { useMemo, useState } from "react";
import {
	type Asset,
	assets as initialAssets,
	schema,
	statusLabels,
} from "./data";
import "./styles.css";

const tone = {
	in_use: "positive",
	in_stock: "accent",
	repair: "caution",
	retired: "neutral",
} as const;

function toRecord(asset: Asset): ListRecord {
	const f = (value: string, displayValue = value) => ({ value, displayValue });
	return {
		sysId: asset.id,
		fields: {
			name: f(asset.name),
			model: f(asset.model),
			status: f(asset.status, statusLabels[asset.status]),
			owner: f(asset.owner, asset.owner || "—"),
		},
	};
}

export default function App() {
	const [assets, setAssets] = useState(initialAssets);
	const [selectedId, setSelectedId] = useState(assets[0].id);
	const [savedAt, setSavedAt] = useState<string | null>(null);
	const selected = assets.find((a) => a.id === selectedId) ?? assets[0];
	const records = useMemo(() => assets.map(toRecord), [assets]);

	return (
		<div className="workspace">
			<NowList
				records={records}
				caption="Hardware assets"
				hideFilter
				onRowClick={(record) => {
					setSelectedId(record.sysId);
					setSavedAt(null);
				}}
				columns={[
					{ field: "name", label: "Asset tag", width: 110 },
					{ field: "model", label: "Model" },
					{
						field: "status",
						label: "Status",
						width: 110,
						render: (record) => (
							<Badge
								tone={tone[record.fields.status?.value as Asset["status"]]}
							>
								{record.fields.status?.displayValue}
							</Badge>
						),
					},
				]}
			/>

			<div className="detail">
				<Heading level={2}>
					{selected.name} · {selected.model}
				</Heading>
				{savedAt && (
					<NotificationMessage
						level="neutral"
						onDismiss={() => setSavedAt(null)}
					>
						Saved at {savedAt}.
					</NotificationMessage>
				)}
				<NowForm
					// A new key per record resets the form's dirty state.
					key={selected.id}
					schema={schema}
					defaultData={selected}
					ui={{
						fields: {
							name: { "ui:readonly": true },
							notes: { "ui:widget": "textarea" },
						},
					}}
					actions={{
						submit: {
							onSubmit: ({ data }) => {
								setAssets((prev) =>
									prev.map((a) =>
										a.id === selected.id
											? { ...a, ...(data as Partial<Asset>) }
											: a,
									),
								);
								setSavedAt(new Date().toLocaleTimeString());
								console.log("Saved", data);
							},
						},
					}}
				/>
			</div>
		</div>
	);
}
