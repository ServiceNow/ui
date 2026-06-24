/**
 * Styled routes using proto CSS (via component imports).
 *
 * Lazy-loaded from app.tsx so the CSS side effects from
 * @servicenow/react-components are only pulled in when
 * these routes are visited — keeping them isolated from
 * the DaisyUI-themed routes.
 */

import type { ListRecord } from "@servicenow/core-components";
import { Button } from "@servicenow/react-components/Button";
import { NowList } from "@servicenow/react-components/NowList";
import { NowSchemaForm } from "@servicenow/react-components/NowSchemaForm";
import { useNavigate, useParams } from "react-router-dom";

const DEFAULT_TABLE = "incident";

/** `#/` and `#/list/:table` — browse a table and drill into a row. */
export function ListPage() {
	const navigate = useNavigate();
	const { table = DEFAULT_TABLE } = useParams();

	return (
		<main className="lf">
			<header className="lf__header">
				<h1 className="lf__title">List → form</h1>
				<p className="lf__subtitle">
					Browse <code>{table}</code> with <code>&lt;NowList&gt;</code>, then
					pick a row to edit it in a <code>&lt;NowSchemaForm&gt;</code>.
				</p>
			</header>

			<NowList
				key={table}
				table={table}
				defaultLimit={10}
				emptyMessage={`No records in ${table}.`}
				onRowClick={(record: ListRecord) =>
					navigate(`/record/${encodeURIComponent(table)}/${record.sysId}`)
				}
			/>
		</main>
	);
}

/** `#/record/:table/:sysId` — edit a single record. Deep-linkable. */
export function RecordPage() {
	const navigate = useNavigate();
	const { table = "", sysId = "" } = useParams();

	return (
		<main className="lf">
			<div className="lf__bar">
				<Button
					variant="secondary"
					onClick={() => navigate(`/list/${encodeURIComponent(table)}`)}
				>
					← Back to list
				</Button>
				<span className="lf__crumb">
					<code>{table}</code> · <code>{sysId}</code>
				</span>
			</div>
			<div className="form-container">
				<NowSchemaForm table={table} sysId={sysId} />
			</div>
		</main>
	);
}
