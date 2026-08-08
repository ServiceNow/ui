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
import type {
	FormDirtyValue,
	NowFormActionsProps,
	NowFormProps,
} from "@servicenow/react-components/unstyled/NowForm";
import type { NowListProps } from "@servicenow/react-components/unstyled/NowList";
import { type ComponentType, type ReactNode, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AppHeader } from "./app-header";

const DEFAULT_TABLE = "incident";

/** The styling-variant component set a route tree renders with. */
export type UiKit = {
	Button: ComponentType<ButtonProps>;
	NowList: ComponentType<NowListProps>;
	NowForm: ComponentType<NowFormProps>;
	NowFormActions: ComponentType<NowFormActionsProps>;
	NowFormActionsProvider: ComponentType<{ children: ReactNode }>;
	NowFormDirtyProvider: ComponentType<{ children: ReactNode }>;
	// Radix's AlertDialog part types aren't individually exported by name;
	// precise typing isn't worth it for a demo's confirm dialog.
	AlertDialog: ComponentType<any>;
	AlertDialogContent: ComponentType<any>;
	AlertDialogTitle: ComponentType<any>;
	AlertDialogDescription: ComponentType<any>;
	AlertDialogFooter: ComponentType<any>;
	AlertDialogCancel: ComponentType<any>;
	AlertDialogAction: ComponentType<any>;
	/** Reads the nearest <NowForm>'s dirty state. */
	useFormDirty: () => FormDirtyValue | null;
};

/**
 * "← Back to list" that goes straight through when the form is clean, or
 * confirms via an AlertDialog when `useFormDirty().isDirty` is true — the
 * dirty check <NowForm> exposes for exactly this kind of navigation
 * guard. Must render inside a <NowFormDirtyProvider> wrapping the form it's
 * guarding (both RecordPage and NewRecordPage already provide one, alongside
 * the <NowFormActionsProvider> the header's action bar needs).
 */
function BackToListButton({
	ui,
	onConfirm,
}: {
	ui: UiKit;
	onConfirm: () => void;
}) {
	const {
		Button,
		AlertDialog,
		AlertDialogContent,
		AlertDialogTitle,
		AlertDialogDescription,
		AlertDialogFooter,
		AlertDialogCancel,
		AlertDialogAction,
		useFormDirty,
	} = ui;
	const { isDirty } = useFormDirty() ?? {};
	const [confirming, setConfirming] = useState(false);

	return (
		<>
			<Button
				variant="secondary"
				onClick={() => (isDirty ? setConfirming(true) : onConfirm())}
			>
				← Back to list
			</Button>
			<AlertDialog open={confirming} onOpenChange={setConfirming}>
				<AlertDialogContent>
					<AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>
					<AlertDialogDescription>
						This record has edits that haven't been saved. Leaving now will
						discard them.
					</AlertDialogDescription>
					<AlertDialogFooter>
						<AlertDialogCancel asChild>
							<Button variant="secondary">Keep editing</Button>
						</AlertDialogCancel>
						<AlertDialogAction asChild>
							<Button variant="danger" onClick={onConfirm}>
								Discard changes
							</Button>
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}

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
};

/**
 * Build the three list-form pages for one styling variant. Call once at module
 * scope so the returned components have stable identities.
 */
export function createRoutePages({
	ui,
	basePath = "",
}: CreateRoutePagesOptions): RoutePages {
	const {
		Button,
		NowList,
		NowForm,
		NowFormActions,
		NowFormActionsProvider,
		NowFormDirtyProvider,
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
				<main className="lf lf--list">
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
			// Two independent providers scope the header to the form below: one
			// for <NowFormActions> (the action bar), one for `useFormDirty()`
			// (BackToListButton). Neither needs the other's provider.
			<NowFormActionsProvider>
				<NowFormDirtyProvider>
					<AppHeader>
						{/* Everything from Back → breadcrumb → form action buttons lives in
						    the sticky header; the form body scrolls beneath it. The built-in
						    Delete confirms via an AlertDialog (see NowForm), and so
						    does Back when the form is dirty (see BackToListButton above). */}
						<BackToListButton ui={ui} onConfirm={backToList} />
						<span className="lf__crumb">
							<code>{table}</code> · <code>{sysId}</code>
						</span>
						<NowFormActions className="lf__header-actions" />
					</AppHeader>
					<main className="lf">
						<div className="form-container">
							{/* hideActions → the footer bar is suppressed; the header owns it. */}
							<NowForm
								table={table}
								sysId={sysId}
								onDeleted={backToList}
								hideActions
							/>
						</div>
					</main>
				</NowFormDirtyProvider>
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
				<NowFormDirtyProvider>
					<AppHeader>
						<BackToListButton ui={ui} onConfirm={backToList} />
						<span className="lf__crumb">
							<code>{table}</code> · new
						</span>
						<NowFormActions className="lf__header-actions" />
					</AppHeader>
					<main className="lf">
						<div className="form-container">
							{/* No sysId → create mode: loads defaults, Save inserts. */}
							<NowForm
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
				</NowFormDirtyProvider>
			</NowFormActionsProvider>
		);
	}

	return { ListPage, RecordPage, NewRecordPage };
}
