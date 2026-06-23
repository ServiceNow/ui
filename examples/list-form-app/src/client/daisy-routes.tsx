/**
 * DaisyUI-themed routes using unstyled components.
 *
 * Lazy-loaded from app.tsx under `#/daisy/*`. All CSS loading is
 * managed by the DaisyThemeProvider (see use-daisy-theme.tsx).
 * A toggle on each page lets you switch DaisyUI on/off at runtime.
 */

import type { ListRecord } from "@servicenow/core-components";
import { Button } from "@servicenow/react-components/unstyled/Button";
import { NowList } from "@servicenow/react-components/unstyled/NowList";
import { NowSchemaForm } from "@servicenow/react-components/unstyled/NowSchemaForm";
import {
	Navigate,
	Route,
	Routes,
	useNavigate,
	useParams,
} from "react-router-dom";
import { DaisyThemeProvider, useDaisyToggle } from "./use-daisy-theme";

const DEFAULT_TABLE = "incident";

function DaisyToggle() {
	const { enabled, toggle } = useDaisyToggle();
	return (
		<label
			style={{
				display: "inline-flex",
				alignItems: "center",
				gap: 6,
				cursor: "pointer",
				fontSize: 13,
			}}
		>
			<input type="checkbox" checked={enabled} onChange={toggle} />
			DaisyUI
		</label>
	);
}

export default function DaisyRoutes() {
	return (
		<DaisyThemeProvider>
			<Routes>
				<Route path="/" element={<DaisyListPage />} />
				<Route path="/list/:table" element={<DaisyListPage />} />
				<Route path="/record/:table/:sysId" element={<DaisyRecordPage />} />
				<Route path="*" element={<Navigate to="/daisy" replace />} />
			</Routes>
		</DaisyThemeProvider>
	);
}

function DaisyListPage() {
	const navigate = useNavigate();
	const { table = DEFAULT_TABLE } = useParams();

	return (
		<main className="lf">
			<header className="lf__header">
				<h1 className="lf__title">
					List → form <small>(DaisyUI)</small>
				</h1>
				<p className="lf__subtitle">
					Browse <code>{table}</code> with <code>&lt;NowList&gt;</code>, then
					pick a row to edit it in a <code>&lt;NowSchemaForm&gt;</code>.
				</p>
				<DaisyToggle />
			</header>

			<NowList
				key={table}
				table={table}
				defaultLimit={10}
				emptyMessage={`No records in ${table}.`}
				onRowClick={(record: ListRecord) =>
					navigate(`/daisy/record/${encodeURIComponent(table)}/${record.sysId}`)
				}
			/>
		</main>
	);
}

function DaisyRecordPage() {
	const navigate = useNavigate();
	const { table = "", sysId = "" } = useParams();

	return (
		<main className="lf">
			<div className="lf__bar">
				<Button
					variant="secondary"
					onClick={() => navigate(`/daisy/list/${encodeURIComponent(table)}`)}
				>
					← Back to list
				</Button>
				<span className="lf__crumb">
					<code>{table}</code> · <code>{sysId}</code>
				</span>
				<DaisyToggle />
			</div>
			<div className="form-container">
				<NowSchemaForm table={table} sysId={sysId} />
			</div>
		</main>
	);
}
