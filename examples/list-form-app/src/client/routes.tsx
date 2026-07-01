/**
 * Shared page bodies for the list → form demo.
 *
 * The styled and DaisyUI route trees render identical JSX; they differ only in
 * which component set they use (styled vs unstyled entries — the CSS boundary)
 * and their URL prefix. So the pages are built once here by {@link
 * createRoutePages}, and each route module calls it with its own component kit
 * + base path.
 */

import type { ListRecord } from "@servicenow/core-components";
import type { ButtonProps } from "@servicenow/react-components/unstyled/Button";
import type { NowListProps } from "@servicenow/react-components/unstyled/NowList";
import type {
	NowFormActionsProps,
	NowSchemaFormProps,
} from "@servicenow/react-components/unstyled/NowSchemaForm";
import type { ComponentType, ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AppHeader } from "./app-header";

const DEFAULT_TABLE = "incident";

/** The styling-variant component set a route tree renders with. */
export type UiKit = {
	Button: ComponentType<ButtonProps>;
	NowList: ComponentType<NowListProps>;
	NowSchemaForm: ComponentType<NowSchemaFormProps>;
	NowFormActions: ComponentType<NowFormActionsProps>;
	NowFormActionsProvider: ComponentType<{ children: ReactNode }>;
};

export type RoutePages = {
	ListPage: ComponentType;
	RecordPage: ComponentType;
	NewRecordPage: ComponentType;
};

export type CreateRoutePagesOptions = {
	/** Styled or unstyled component set. */
	ui: UiKit;
	/** URL prefix for navigation, e.g. `""` (styled) or `"/daisy"`. */
	basePath?: string;
	/** Extra node appended to the list-page title, e.g. `(DaisyUI)`. */
	titleTag?: ReactNode;
};

/**
 * Build the three list-form pages for one styling variant. Call once at module
 * scope so the returned components have stable identities.
 */
export function createRoutePages({
	ui,
	basePath = "",
	titleTag,
}: CreateRoutePagesOptions): RoutePages {
	const {
		Button,
		NowList,
		NowSchemaForm,
		NowFormActions,
		NowFormActionsProvider,
	} = ui;
	const path = (p: string) => `${basePath}${p}`;

	/** `#/` and `#/list/:table` — browse a table and drill into a row. */
	function ListPage() {
		const navigate = useNavigate();
		const { table = DEFAULT_TABLE } = useParams();

		return (
			<>
				<AppHeader>
					{/* The "+ New" action lives in the sticky header, beside the toggle. */}
					<Button
						className="lf__spacer"
						onClick={() =>
							navigate(path(`/create/${encodeURIComponent(table)}`))
						}
					>
						+ New {table}
					</Button>
				</AppHeader>
				<main className="lf">
					<header className="lf__header">
						<h1 className="lf__title">List → form{titleTag}</h1>
						<p className="lf__subtitle">
							Browse <code>{table}</code> with <code>&lt;NowList&gt;</code>,
							then pick a row to edit it in a <code>&lt;NowSchemaForm&gt;</code>
							.
						</p>
					</header>

					<NowList
						key={table}
						table={table}
						defaultLimit={10}
						emptyMessage={`No records in ${table}.`}
						onRowClick={(record: ListRecord) =>
							navigate(
								path(`/record/${encodeURIComponent(table)}/${record.sysId}`),
							)
						}
					/>
				</main>
			</>
		);
	}

	/** `#/record/:table/:sysId` — edit a single record. Deep-linkable. */
	function RecordPage() {
		const navigate = useNavigate();
		const { table = "", sysId = "" } = useParams();
		const backToList = () =>
			navigate(path(`/list/${encodeURIComponent(table)}`));

		return (
			// Provider scopes the header + form so <NowFormActions> in the header
			// binds to the <NowSchemaForm> below.
			<NowFormActionsProvider>
				<AppHeader>
					{/* Everything from Back → breadcrumb → form action buttons lives in
					    the sticky header; the form body scrolls beneath it. The built-in
					    Delete confirms via an AlertDialog (see NowSchemaForm). */}
					<Button variant="secondary" onClick={backToList}>
						← Back to list
					</Button>
					<span className="lf__crumb">
						<code>{table}</code> · <code>{sysId}</code>
					</span>
					<NowFormActions className="lf__header-actions" />
				</AppHeader>
				<main className="lf">
					<div className="form-container">
						{/* hideActions → the footer bar is suppressed; the header owns it. */}
						<NowSchemaForm
							table={table}
							sysId={sysId}
							onDeleted={backToList}
							hideActions
						/>
					</div>
				</main>
			</NowFormActionsProvider>
		);
	}

	/** `#/create/:table` — create a new record, then jump to its form on save. */
	function NewRecordPage() {
		const navigate = useNavigate();
		const { table = DEFAULT_TABLE } = useParams();
		const backToList = () =>
			navigate(path(`/list/${encodeURIComponent(table)}`));

		return (
			<NowFormActionsProvider>
				<AppHeader>
					<Button variant="secondary" onClick={backToList}>
						← Back to list
					</Button>
					<span className="lf__crumb">
						<code>{table}</code> · new
					</span>
					<NowFormActions className="lf__header-actions" />
				</AppHeader>
				<main className="lf">
					<div className="form-container">
						{/* No sysId → create mode: loads defaults, Save inserts. */}
						<NowSchemaForm
							table={table}
							onCancel={backToList}
							onCreated={(newSysId) =>
								navigate(
									path(`/record/${encodeURIComponent(table)}/${newSysId}`),
								)
							}
							hideActions
						/>
					</div>
				</main>
			</NowFormActionsProvider>
		);
	}

	return { ListPage, RecordPage, NewRecordPage };
}
