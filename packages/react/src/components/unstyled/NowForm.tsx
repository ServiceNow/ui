/**
 * <NowForm> — schema-driven React form.
 *
 * Two input shapes, mutually exclusive at the type level:
 *
 *   1. Table mode (Glide-backed) — form fetches schema + record itself and
 *      saves via the Glide record API on submit.
 *
 *        <NowForm table="sys_user" sysId={sysId} />
 *
 *   2. Schema mode (BYO) — consumer supplies the schema + data, owns
 *      submit wiring.
 *
 *        <NowForm schema={schema} ui={ui} data={data} onChange={setData} />
 *
 * In schema mode `data` is optional (controlled vs uncontrolled).
 * In either mode children can be `<NowField>` markers to drive
 * selective rendering or per-field overrides.
 *
 * Submit:
 *   - In table mode, an internal Glide save handler is wired automatically
 *     unless the consumer passes `onSubmit`.
 *   - The form renders a default Save button whenever an `onSubmit` handler
 *     exists. Customize the button text via `submitLabel`.
 */

import type { FormActionRecord, UIOptions } from "@servicenow/core-components";
import {
	createValidationEngine,
	customFieldRule,
	displayStringOf,
	executeFormAction,
	type FieldSpec,
	type GlideWriteError,
	hintOf,
	isDisplayMode,
	isJournalInternalType,
	type Option,
	serializeFormFields,
	toFieldContext,
	toFormMessages,
	toGlideWriteError,
	type UISchema,
	type ValidationFormMessage,
	type ValidationResult,
	walkSchema,
	withOptions,
} from "@servicenow/core-components";
import type { JSONSchema7 } from "json-schema";
import {
	Children,
	type FormEvent,
	isValidElement,
	type ReactElement,
	type ReactNode,
	useCallback,
	useEffect,
	useId,
	useMemo,
	useState,
} from "react";
import { useBeforeUnload } from "../../hooks/useBeforeUnload";
import { useDataLookup } from "../../hooks/useDataLookup";
import { type DirtyFields, useDirtyFields } from "../../hooks/useDirtyFields";
import type { FormMessageOptions } from "../../hooks/useFormMessages";
import {
	type MessageInput,
	useFormMessages,
} from "../../hooks/useFormMessages";
import { useGlideActions } from "../../hooks/useGlideActions";
import { useGlideDelete } from "../../hooks/useGlideDelete";
import { useGlideForm } from "../../hooks/useGlideForm";
import { type SubmitResult, useGlideSubmit } from "../../hooks/useGlideSubmit";
import { dispatchWidget } from "../../registry";
import { registerDefaultWidgets } from "../../widgets/index";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogTitle,
} from "./AlertDialog";
import { Button, type ButtonVariant } from "./Button";
import { FieldA11yContext, FieldWrapper } from "./FieldWrapper";
import {
	FormActionsContext,
	type FormActionsValue,
	useFormActionsRegistry,
} from "./FormActionsContext";
import { FormContext } from "./FormContext";
import {
	FormDirtyContext,
	type FormDirtyValue,
	useFormDirtyRegistry,
} from "./FormDirtyContext";
import { FormMessages } from "./FormMessages";
import {
	FormMessagesContext,
	useFormMessagesRegistry,
} from "./FormMessagesContext";
import {
	buildDefaultActions,
	type FormAction,
	type FormActionConfirm,
	type FormActionContext,
	type FormMode,
} from "./formActions";
import { NotificationMessage } from "./NotificationMessage";
import { NowField, type NowFieldProps } from "./NowField";
import { NowFormActions } from "./NowFormActions";
import { useInstanceOptions } from "./NowInstanceProvider";
import { ReadOnlyValue } from "./ReadOnlyValue";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./Tabs";

export type {
	BucketOptions,
	FormMessageEvent,
	FormMessageOptions,
	MessageBucket,
	MessageLevel,
	MessageOperation,
	MessagePlacement,
} from "../../hooks/useFormMessages";
export { type FormDirtyValue, useFormDirty } from "./FormDirtyContext";
// Same-entry rule as the action bar above: <FormMessages> reads a React context
// this entry creates, so it has to ship from here to be the same context.
export {
	FormMessages,
	type FormMessagesProps,
	type OfferedPlacement,
} from "./FormMessages";
// Re-exported from the form's own entry so the action bar and its provider are
// bundled with <NowForm> — they share one React context only when they
// live in the same entry (the build ships standalone, un-split entries).
export {
	type FormActionsValue,
	NowFormActions,
	type NowFormActionsProps,
	useFormActions,
} from "./NowFormActions";
export { NowFormProvider } from "./NowFormProvider";

registerDefaultWidgets();

/**
 * Platform save/update/insert/delete verbs — including the workspace `ws_`
 * variants (`sysverb_ws_save`, `sysverb_ws_delete`). The form owns these via
 * its built-in Save and Delete actions, so they're filtered out of the fetched
 * platform actions to avoid duplicate buttons.
 */
const SAVE_DELETE_VERB = /^sysverb_(ws_)?(update|insert|save|delete)/;

/**
 * Map a platform UI Action's style hint ({@link FormActionRecord.formStyle},
 * server-shaped: `"primary" | "destructive" | null`) to a {@link ButtonVariant}.
 * Exported so consumers rendering their own action buttons (e.g. from
 * {@link useGlideActions}) don't each write this ternary by hand.
 */
export function formActionStyleToVariant(
	style: FormActionRecord["formStyle"],
): ButtonVariant {
	if (style === "primary") return "primary";
	if (style === "destructive") return "negative";
	return "secondary";
}

type ResolvedConfirm = {
	title: string;
	description?: string;
	confirmLabel: string;
	cancelLabel: string;
	confirmVariant: ButtonVariant;
};

/**
 * Normalize an action's `confirm` (a plain message string or a
 * {@link FormActionConfirm}) into the fields the confirmation dialog renders,
 * falling back to the action's own label/variant.
 */
function resolveConfirm(action: FormAction): ResolvedConfirm {
	const confirm = action.confirm;
	const c: FormActionConfirm =
		typeof confirm === "string" ? { description: confirm } : (confirm ?? {});
	return {
		title: c.title ?? "Are you sure?",
		description: c.description,
		confirmLabel: c.confirmLabel ?? action.label ?? "Confirm",
		cancelLabel: c.cancelLabel ?? "Cancel",
		confirmVariant: c.confirmVariant ?? action.variant ?? "primary",
	};
}

/**
 * Thrown by `validateField(name)` for a name not in this form. Distinct from
 * `Error` so `handleSubmit` can tell a typo'd field name (programmer error)
 * apart from a real submit failure — it fails loud in dev instead of showing
 * a misleading `submitError` banner to the end user.
 */
export class UnknownFieldError extends Error {}

/**
 * Argument passed to a consumer's `onSubmit`. The built-in validation
 * (mandatory + JSON-Schema + data-type) has already passed by the time this
 * runs; the form's default save runs AFTER your handler resolves, UNLESS you
 * call `preventDefault()`. Async handlers are awaited first, so the default
 * never races your code.
 *
 * For custom form-wide validation, do it here: run your checks (optionally
 * reusing the engine via `validateField` / `validateForm`), surface messages
 * with `setFieldErrors` / `setFormMessages`, and `preventDefault()` to stop the
 * save.
 *
 * ```tsx
 * onSubmit={async (e) => {
 *   const msg = await checkAvailability(e.data.username);
 *   if (msg) { e.setFieldErrors({ username: [msg] }); e.preventDefault(); }
 * }}
 * ```
 *
 * - Throwing from the handler counts as preventing the default; the thrown
 *   error is surfaced as `submitError` on the form.
 * - `preventDefault()` is idempotent.
 * - In schema mode (BYO) there's no default save, so `preventDefault` is a no-op.
 */
export type NowFormSubmitEvent = {
	/** Current form values at the moment the user clicked Save. */
	data: Record<string, unknown>;
	/**
	 * Skip the auto-wired default save (Glide save + reload in table
	 * mode). No-op in schema mode (BYO — no default).
	 */
	preventDefault: () => void;
	/**
	 * Run the validation engine on one field; returns its error messages.
	 * Throws {@link UnknownFieldError} for a name not in this form — a
	 * programmer error, not a submit failure.
	 */
	validateField: (name: string) => Promise<string[]>;
	/** Run the validation engine on the whole form. */
	validateForm: () => Promise<ValidationResult>;
	/**
	 * Merge field errors into the form's inline error UI — keys not present in
	 * `errors` are left untouched, so independent checks can each report their
	 * own field without clobbering one another.
	 */
	setFieldErrors: (errors: Record<string, string[]>) => void;
	/**
	 * Append summary messages to the form's error UI (does not replace
	 * existing messages from this or an earlier `setFormMessages` call).
	 */
	setFormMessages: (messages: ValidationFormMessage[]) => void;
};

type SubmitHandler = (event: NowFormSubmitEvent) => void | Promise<void>;

/**
 * Argument passed to a consumer's `onDelete`. Mirrors {@link NowFormSubmitEvent}:
 * the form's default delete (Glide delete in table mode) runs AFTER your
 * handler resolves, UNLESS you call `preventDefault()`. Use the intercept to
 * confirm-with-your-own-modal, run a soft delete, or replace the default
 * entirely.
 */
export type DeleteEvent = {
	/** Current form values at the moment the user clicked Delete. */
	data: Record<string, unknown>;
	/** Skip the auto-wired default delete. No-op in schema mode. */
	preventDefault: () => void;
};

type DeleteHandler = (event: DeleteEvent) => void | Promise<void>;

/**
 * Props accepted in both modes.
 */
export type NowFormCommonProps = {
	/**
	 * Show only the fields listed in `<NowField>` children, in markup order.
	 * @default false
	 */
	selective?: boolean;
	/** Extra class on the form element. */
	className?: string;
	/**
	 * Submit handler. Receives `{ data, preventDefault }`. The auto-wired
	 * default save (Glide, table mode) runs after this resolves UNLESS the
	 * consumer calls `preventDefault()`. Omit this prop to run the default
	 * with no intercept.
	 */
	onSubmit?: SubmitHandler;
	/**
	 * Delete handler. Receives `{ data, preventDefault }`. In table mode the
	 * auto-wired Glide delete runs after this resolves unless you call
	 * `preventDefault()`. Providing this (or running in table mode) surfaces a
	 * Delete action in the footer — but only when editing an existing record.
	 */
	onDelete?: DeleteHandler;
	/** Called after a delete succeeds — e.g. to navigate away from the record. */
	onDeleted?: () => void;
	/**
	 * Whether the Delete action is available. Defaults to `true`, so a table-mode
	 * form (which has an auto-wired Glide delete) shows Delete when editing an
	 * existing record. Set `false` to suppress it. In schema mode Delete only
	 * appears when you also provide `onDelete`.
	 *
	 * @default true
	 */
	deletable?: boolean;
	/** Cancel handler. Providing this surfaces a Cancel action in the footer. */
	onCancel?: () => void;
	/**
	 * Override the footer actions entirely. When set, the default
	 * Save/Delete/Cancel set is not built — you render exactly these.
	 */
	actions?: FormAction[];
	/**
	 * Suppress the built-in footer action bar. The actions are still computed
	 * and published to the nearest {@link NowFormProvider}, so you can
	 * render them elsewhere (e.g. a header) with `<NowFormActions>`.
	 *
	 * @default false
	 */
	hideActions?: boolean;
	/**
	 * Whether the form is creating a new record or editing an existing one.
	 * Drives mode-aware actions (Delete hides in `"create"`). Derived from the
	 * sys_id in table mode.
	 *
	 * @default "edit"
	 */
	mode?: FormMode;
	/**
	 * Label for the default Save button.
	 * @default "Save"
	 */
	submitLabel?: string;
	/**
	 * Label for the default Delete button.
	 * @default "Delete"
	 */
	deleteLabel?: string;
	/**
	 * Label for the default Cancel button.
	 * @default "Cancel"
	 */
	cancelLabel?: string;
	/**
	 * Where this form's messages render, and how each kind is treated — see
	 * {@link FormMessageOptions}. `onMessage` there is also the hook for
	 * observing, suppressing or retargeting any single message.
	 */
	messageOptions?: FormMessageOptions;
	/**
	 * Render every field read-only. A per-field `ui:readonly` (or
	 * `<NowField readOnly>`) still wins, so individual fields can opt back
	 * into editing. Useful for record-view screens.
	 */
	readOnly?: boolean;
	/**
	 * `"display"` renders every field as plain label/value text (no input
	 * chrome) — a flat read-only view. `"edit"` renders controls. A per-field
	 * `ui:displaymode` overrides this.
	 *
	 * @default "edit"
	 */
	displayMode?: "edit" | "display";
	/** `<NowField>` markers, plus any other content to render in the form. */
	children?: ReactNode;
};

/**
 * Table-mode props: the form fetches its own schema, UI, and record for
 * `table` / `sysId` and saves via the Glide record API.
 */
export type NowFormTableProps = NowFormCommonProps & {
	/** Glide table name. Form fetches schema, UI, and record automatically. */
	table: string;
	/**
	 * Record sys_id to load. Omit (or pass `""` / `"-1"`) for a new-record
	 * form: the form loads the table's create layout with default values and
	 * inserts on save.
	 */
	sysId?: string;
	/**
	 * Called after a new record is inserted, with its sys_id — e.g. to navigate
	 * to the saved record. Only fires in create mode.
	 */
	onCreated?: (sysId: string) => void;
	/**
	 * Form view (e.g. `"default"`, `"mobile"`, `"esc"`). Wires through to
	 * the GraphQL `view` variable on `nowUiForm`. Falls back to the
	 * platform default when omitted.
	 */
	view?: string;
	/**
	 * Fetch and render the record's platform UI Actions (Resolve, etc.) —
	 * condition/ACL-filtered server-side — alongside the built-in Save/Delete/
	 * Cancel. Set `false` to skip the extra round-trip and show only the
	 * built-in actions.
	 *
	 * @default true
	 */
	platformActions?: boolean;
	schema?: never;
	ui?: never;
	data?: never;
	defaultData?: never;
	onChange?: never;
	displayValues?: never;
};

/**
 * Schema-mode props: the consumer supplies the JSON Schema and data, and owns
 * the submit wiring.
 */
export type NowFormSchemaProps = NowFormCommonProps & {
	table?: never;
	sysId?: never;
	/** JSON Schema describing the fields to render. */
	schema: JSONSchema7;
	/** UI Schema layered on top: widget choices, labels, order, per-field options. */
	ui?: UISchema;
	/** Controlled data. If provided, also provide onChange. */
	data?: Record<string, unknown>;
	/** Uncontrolled initial data. */
	defaultData?: Record<string, unknown>;
	/** Fires on every field edit with the next data and the field that changed. */
	onChange?: (
		data: Record<string, unknown>,
		change: { field: string; value: unknown },
	) => void;
	/** Resolved labels for reference-type fields. */
	displayValues?: Record<string, string>;
};

export type NowFormProps = NowFormTableProps | NowFormSchemaProps;

type FieldOverride = {
	props: NowFieldProps;
};

export function NowForm(props: NowFormProps) {
	return "table" in props && typeof props.table === "string" ? (
		<GlideBackedForm {...(props as NowFormTableProps)} />
	) : (
		<SchemaDrivenForm {...(props as NowFormSchemaProps)} />
	);
}

/* ─── table mode wrapper ─── */

/**
 * What the form has to show about a save, or `undefined` when the server kept
 * everything it was sent — the common case. Shared by the insert and update
 * paths: a before rule fires on both, so both can come back `partial`.
 */
function toSaveOutcome(result: SubmitResult): DefaultSaveOutcome | undefined {
	// Messages count as something to report: a rule can narrate a save it
	// allowed, and that wording is only in this response.
	if (result.status === "success" && result.serverMessages.length === 0)
		return undefined;
	return {
		fieldErrors: result.fieldErrors,
		// Every reported field is one we submitted and the server stored
		// differently — the case the user has no other way to notice.
		replacedFields: result.fieldWriteErrors.map((fe) => fe.field),
		serverMessages: result.serverMessages,
	};
}

function GlideBackedForm(props: NowFormTableProps) {
	const {
		table,
		sysId,
		onCreated,
		view,
		onSubmit,
		onDelete,
		onDeleted,
		onCancel,
		deletable,
		platformActions = true,
		actions,
		hideActions,
		mode,
		selective,
		className,
		submitLabel,
		deleteLabel,
		cancelLabel,
		readOnly,
		displayMode,
		messageOptions,
		children,
	} = props;

	// A missing/`"-1"`/empty sys_id means "new record". The form-layout query
	// needs the explicit `"-1"` sentinel to return the create layout + defaults
	// (an empty string yields no fields), so normalize to it for every Glide
	// call. Save then inserts (see useGlideSubmit) instead of updating.
	const isCreate = !sysId || sysId === "-1";
	const loadSysId = isCreate ? "-1" : sysId;

	// For the UI-action calls below; the hooks read the instance themselves.
	const instance = useInstanceOptions();

	const { form, error, reload } = useGlideForm(
		table,
		loadSysId,
		view ? { view } : undefined,
	);
	// Journal fields (work_notes, comments) write successfully but read back
	// empty — the text lands in sys_journal_field, not the record's column. Left
	// in the comparison, every journal entry would be reported as discarded, so
	// they're excluded by dictionary type.
	const journalFields = useMemo(
		() =>
			Object.entries(
				(form?.schema.properties ?? {}) as Record<string, JSONSchema7>,
			)
				.filter(([, prop]) =>
					isJournalInternalType(
						(prop as Record<string, unknown>)["x-snc-internal-type"] as
							| string
							| undefined,
					),
				)
				.map(([name]) => name),
		[form?.schema],
	);
	const { submit } = useGlideSubmit(table, loadSysId, {
		ignoreFields: journalFields,
		// The form submits every field it holds, so without the loaded record as a
		// baseline, values the server derives (priority from impact + urgency)
		// would be reported as though the user's input had been discarded.
		baseline: form?.data,
	});
	const { remove } = useGlideDelete(table, loadSysId);
	const encodedRecord = form?.meta.encodedRecord;
	// Platform actions ride along with the form load (one round-trip). Only fetch
	// them separately when the combined query returned none — i.e. an older
	// instance whose schema lacks the `uiActions` backend, where useGlideActions
	// can still reach the Lit `getFormActions` fallback.
	const combinedActions = form?.actions ?? null;
	const needsActionFallback =
		platformActions && !actions && !!form && combinedActions === null;
	const { actions: fallbackActions, reload: reloadFallbackActions } =
		useGlideActions(table, loadSysId, {
			view,
			encodedRecord,
			enabled: needsActionFallback,
		});
	const uiActions = combinedActions ?? fallbackActions;
	const [data, setData] = useState<Record<string, unknown>>({});
	const [displayValues, setDisplayValues] = useState<Record<string, string>>(
		{},
	);
	// Dirty tracking lives here rather than in SchemaDrivenForm because table
	// mode is where both ends of it are: the baseline (the record as loaded) and
	// the data-lookup recompute below, whose derived values bypass the form's
	// own setValue. SchemaDrivenForm reads and publishes it.
	const dirty = useDirtyFields();
	const { markChanged: markDirty, rebase: rebaseDirty } = dirty;

	// Recompute derived fields (e.g. priority from impact/urgency) as the user
	// edits, via the table's data-lookup definitions.
	const { recompute } = useDataLookup({
		table,
		sysId: loadSysId,
		fields: form?.dataLookupFields,
		encodedRecord: form?.meta.encodedRecord,
	});

	// Seed local data + labels once the form arrives (and on reload after save);
	// let edits flow through useState.
	useEffect(() => {
		if (form) {
			setData(form.data);
			setDisplayValues(form.displayValues);
			// The record as loaded is the dirty-check baseline — "as last saved"
			// after a post-save reload, so anything typed since either point counts
			// as dirty and nothing else does.
			rebaseDirty(form.data);
		}
	}, [form, rebaseDirty]);

	// Apply a field edit, then run any data lookups it triggers and merge the
	// recomputed values + labels back in.
	const handleChange = useCallback(
		(next: Record<string, unknown>, change: { field: string }) => {
			setData(next);
			void recompute(change.field, next, displayValues).then((updates) => {
				if (!updates) return;
				setData((d) => ({ ...d, ...updates.values }));
				setDisplayValues((dv) => ({ ...dv, ...updates.displayValues }));
				// These land in `data` directly, without passing through the form's
				// setValue, so mark them dirty here — otherwise a field the lookup
				// recomputed (incident priority, say) would be missing from
				// `dirtyFields` even though it no longer matches the loaded record.
				markDirty(updates.values);
			});
		},
		[recompute, displayValues, markDirty],
	);

	// Save, then re-fetch so the form reflects whatever the server changed
	// (derived/recalculated fields, normalized values). A rejected save throws
	// before reaching the reload, so the user's edits survive it. A
	// consumer-supplied onSubmit owns its own refresh, so we don't reload after it.
	const saveAndRefresh = useCallback(
		async (
			next: Record<string, unknown>,
		): Promise<DefaultSaveOutcome | undefined> => {
			const result = await submit(next);
			// On insert, hand the new sys_id to the consumer (e.g. to navigate to
			// the saved record) — there's no point reloading the throwaway draft.
			//
			// A create reports a partial save the same way an edit does: a before
			// rule fires on insert too, so this is the one path where discarded
			// input is least recoverable. `onCreated` still fires — the row exists,
			// and withholding its sys_id would leave the form in create mode, where
			// saving again inserts a second record. A consumer that navigates from
			// `onCreated` therefore replaces the form before the warning is read;
			// one that wants to show it should defer navigating until it has looked
			// at what the save reported.
			if (isCreate) {
				const outcome = toSaveOutcome(result);
				if (result.sysId) onCreated?.(result.sysId);
				return outcome;
			}
			// Reload even on a partial save: the row WAS written, so the server is
			// now authoritative, and re-reading is how the form picks up correctly
			// typed values for whatever a business rule replaced. (The raw
			// `serverValues` are strings; the loader coerces them per field type.)
			await reload();
			return toSaveOutcome(result);
		},
		[submit, reload, isCreate, onCreated],
	);

	// Default delete: hit the Glide delete endpoint. The form composes this with
	// a consumer `onDelete` intercept; `onDeleted` (navigation) fires after.
	const deleteRecord = useCallback(async () => remove(), [remove]);

	// Map the server-fetched platform UI Actions (Resolve, etc.) into the form's
	// action model. Save/update/delete verbs are dropped — the built-in
	// Save/Delete own those — so this surfaces the table-specific extras. A
	// server action POSTs the current edits to the UI-action endpoint, then
	// reloads the record + the action set (conditions re-evaluate). A client
	// action has no scripting sandbox here, so it defers to `onClientAction`.
	const extraActions = useMemo<FormAction[]>(() => {
		const buttons = uiActions?.buttons;
		if (!buttons?.length) return [];
		return buttons
			.filter((a) => !SAVE_DELETE_VERB.test(a.actionName))
			.sort((a, b) => a.order - b.order)
			.map((a) => ({
				name: `platform:${a.id || a.actionName}`,
				label: a.name,
				title: a.hint,
				variant: formActionStyleToVariant(a.formStyle),
				onClick: async (ctx) => {
					await executeFormAction({
						actionId: a.id,
						table,
						sysId: loadSysId,
						fields: serializeFormFields(ctx.data, displayValues),
						encodedRecord,
						instance,
					});
					// reload() re-fetches the form, which re-fetches its combined
					// actions too; only refresh the standalone fallback separately.
					await reload();
					if (needsActionFallback) await reloadFallbackActions();
				},
			}));
	}, [
		uiActions,
		table,
		loadSysId,
		displayValues,
		encodedRecord,
		reload,
		needsActionFallback,
		reloadFallbackActions,
		instance,
	]);

	const derivedMode: FormMode = mode ?? (isCreate ? "create" : "edit");

	// Messages the server attached to this form load (scope conflicts, the
	// record's last error). Not business-rule output — see `toFormMessages`.
	// `stripMarkup` is passed down because core strips on the read path: opting
	// out later can't recover markup already gone.
	const loadStripMarkup = messageOptions?.load?.stripMarkup;
	const serverMessages = useMemo(
		() => (form ? toFormMessages(form, { stripMarkup: loadStripMarkup }) : []),
		[form, loadStripMarkup],
	);

	if (error) {
		return (
			<NotificationMessage level="negative">
				Error loading {table}: {error}
			</NotificationMessage>
		);
	}
	if (!form) {
		return <NotificationMessage>Loading…</NotificationMessage>;
	}

	return (
		<SchemaDrivenForm
			schema={form.schema}
			ui={form.ui}
			data={data}
			onChange={handleChange}
			displayValues={displayValues}
			dirty={dirty}
			onSubmit={onSubmit}
			defaultSave={saveAndRefresh}
			onDelete={onDelete}
			onDeleted={onDeleted}
			defaultDelete={deleteRecord}
			deletable={deletable}
			reload={reload}
			onCancel={onCancel}
			actions={actions}
			hideActions={hideActions}
			extraActions={extraActions}
			mode={derivedMode}
			selective={selective}
			className={className}
			submitLabel={submitLabel}
			deleteLabel={deleteLabel}
			cancelLabel={cancelLabel}
			readOnly={readOnly}
			displayMode={displayMode}
			messageOptions={messageOptions}
			serverMessages={serverMessages}
			glideTable={table}
			glideSysId={loadSysId}
		>
			{children}
		</SchemaDrivenForm>
	);
}

/* ─── schema-mode renderer ─── */

/**
 * What the auto-wired save reports back when the server did not keep everything
 * it was sent. Returned (rather than thrown) because the row *was* written —
 * the form has to stay open and explain, not treat it as a failed save.
 */
type DefaultSaveOutcome = {
	/** Per-field reasons, ready to merge into the inline errors. */
	fieldErrors: Record<string, string[]>;
	/** Fields the server stored with a different value than we submitted. */
	replacedFields: string[];
	/** What the rules that ran said, in their own words. */
	serverMessages: ValidationFormMessage[];
};

/**
 * Internal props the table-mode wrapper threads through:
 *   - `glideTable` / `glideSysId` — context for reference lookups
 *   - `defaultSave` — the auto-wired Glide save. Runs after a consumer
 *     `onSubmit` resolves, unless that handler called `preventDefault()`.
 *   - `defaultDelete` — the auto-wired Glide delete, composed with `onDelete`.
 *   - `reload` — re-fetch the record; exposed to action handlers.
 */
type SchemaDrivenFormProps = NowFormSchemaProps & {
	glideTable?: string;
	glideSysId?: string;
	defaultSave?: (
		data: Record<string, unknown>,
	) => Promise<DefaultSaveOutcome | undefined>;
	/** Resolves with what the rules that ran said while allowing the delete. */
	defaultDelete?: () => Promise<ValidationFormMessage[]>;
	deletable?: boolean;
	/** Server-fetched platform actions (Resolve, etc.) woven into the defaults. */
	extraActions?: FormAction[];
	reload?: () => Promise<void>;
	/**
	 * Messages the server sent with the form load, already normalised by
	 * `toFormMessages`. Rendered separately from validation output: they describe
	 * the record's server-side state, so an edit doesn't clear them — only a
	 * reload does.
	 */
	serverMessages?: ValidationFormMessage[];
	/**
	 * Dirty tracker owned by table mode, which rebases it on every load/reload
	 * and feeds it the values its data lookups derive. Schema mode has no such
	 * external signal, so it tracks its own instead (see `ownDirty` below).
	 */
	dirty?: DirtyFields;
};

function SchemaDrivenForm(props: SchemaDrivenFormProps) {
	const {
		schema,
		ui = {},
		data,
		defaultData,
		onChange,
		displayValues = {},
		selective = false,
		className,
		onSubmit,
		onDelete,
		onDeleted,
		onCancel,
		deletable = true,
		actions,
		hideActions = false,
		extraActions,
		mode = "edit",
		submitLabel: submitLabelProp,
		deleteLabel = "Delete",
		cancelLabel = "Cancel",
		readOnly = false,
		displayMode = "edit",
		messageOptions,
		glideTable,
		glideSysId,
		defaultSave,
		defaultDelete,
		reload,
		serverMessages = [],
		dirty: dirtyProp,
		children,
	} = props;

	// Default the submit label to the mode: "Create" for a new record, "Save"
	// when editing. An explicit `submitLabel` always wins.
	const submitLabel =
		submitLabelProp ?? (mode === "create" ? "Create" : "Save");

	const isControlled = data !== undefined;
	const [internalData, setInternalData] = useState<Record<string, unknown>>(
		defaultData ?? {},
	);
	const currentData = isControlled ? data : internalData;

	// Which fields differ from the baseline, tracked incrementally as changes
	// land (see useDirtyFields) rather than diffed field-by-field on every
	// render. Table mode passes its own tracker in — its baseline is the loaded
	// record, and it has derived values of its own to report; schema mode owns
	// one whose baseline starts as whatever `currentData` is at mount and is
	// rebased after a successful submit. Same controlled/uncontrolled split as
	// `data` above, so `ownDirty` goes unused in table mode.
	const ownDirty = useDirtyFields(currentData);
	const {
		isDirty,
		dirtyFields,
		markChanged: markDirty,
		rebase: rebaseDirty,
	} = dirtyProp ?? ownDirty;
	useBeforeUnload(isDirty);

	// Field errors from the last submit attempt; they render beneath each field.
	// Everything form-level goes to the message service instead.
	const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

	// One service per form, holding every form-level message and deciding which
	// placement it renders in.
	const messages = useFormMessages(messageOptions);
	// The publishers are stable; `messages` changes on every publish, so an
	// effect that publishes must depend on these instead.
	const {
		set: setMessages,
		add: addMessages,
		remove: removeMessages,
	} = messages;

	const setValue = useCallback(
		(name: string, value: unknown) => {
			// Controlled without onChange can't actually apply the update — treat
			// it as read-only rather than clearing validation state for a value
			// that hasn't (and can't) change.
			if (isControlled && !onChange) return;
			const next = { ...currentData, [name]: value };
			if (!isControlled) setInternalData(next);
			// Re-check only the field that just changed against the baseline —
			// see useDirtyFields for why this is incremental rather than a
			// full-form diff.
			markDirty({ [name]: value });
			// Editing a field clears its own stale error. The summary banner stays
			// up as long as any field error remains — once the last one resolves,
			// clear it too, along with a consumer's cross-field setFormMessages()
			// that has no fieldErrors entry to key off. Only those: what came back
			// from a save, a delete or a UI action reports what happened, and an
			// edit doesn't make it untrue.
			const remaining = fieldErrors[name]
				? Object.fromEntries(
						Object.entries(fieldErrors).filter(([key]) => key !== name),
					)
				: fieldErrors;
			if (remaining !== fieldErrors) setFieldErrors(remaining);
			if (Object.keys(remaining).length === 0)
				removeMessages(
					"action",
					(m) => m.operation === undefined || m.operation === "validate",
				);
			onChange?.(next, { field: name, value });
		},
		[
			currentData,
			isControlled,
			onChange,
			fieldErrors,
			removeMessages,
			markDirty,
		],
	);

	const overrides = useMemo(() => extractOverrides(children), [children]);

	const fields = useMemo<FieldSpec[]>(() => {
		if (selective) {
			const props = (schema.properties ?? {}) as Record<string, JSONSchema7>;
			const required = new Set(
				Array.isArray(schema.required) ? schema.required : [],
			);
			const uiFields = ui.fields ?? {};
			return overrides.order
				.map((name): FieldSpec | null => {
					const prop = props[name];
					if (!prop) {
						console.warn(
							`[ui-components] <NowField name="${name}"> doesn't match any property on the JSON Schema. Skipping.`,
						);
						return null;
					}
					return {
						name,
						schema: prop,
						required: required.has(name),
						ui: uiFields[name],
					};
				})
				.filter((f): f is FieldSpec => f !== null);
		}
		return walkSchema(schema, ui);
	}, [schema, ui, selective, overrides]);

	// Live option lists reported by dependent-choice widgets (see
	// widgets/Select.tsx, widgets/Radio.tsx), keyed by field name — populated
	// whenever a field's controlling value changes and it re-fetches its
	// options. Lets validation check the current list instead of the
	// schema's load-time static one (see validationFields below).
	const [fieldOptions, setFieldOptionsState] = useState<
		Record<string, Option[]>
	>({});
	const setFieldOptions = useCallback((name: string, options: Option[]) => {
		setFieldOptionsState((prev) =>
			prev[name] === options ? prev : { ...prev, [name]: options },
		);
	}, []);

	// Fields as validation should see them: same effective ui as rendering
	// (form-level `readOnly` + any <NowField> override), so a field
	// that's rendered read-only is never validated as if it were editable.
	// Deliberately excludes the transient `busy` state — that's a rendering
	// concern, not a permanent editability one, and busy is already true by
	// the time handleSubmit calls validateForm. Also swaps in a dependent
	// field's live options (fieldOptions) so a value the widget's refreshed
	// list allows isn't rejected against the schema's stale one.
	const validationFields = useMemo<FieldSpec[]>(
		() =>
			fields.map((f) => ({
				...f,
				schema: fieldOptions[f.name]
					? withOptions(f.schema, fieldOptions[f.name])
					: f.schema,
				ui: applyFormDefaults(
					mergeUi(f.ui, overrides.byName[f.name]?.props),
					readOnly,
					displayMode,
				),
			})),
		[fields, fieldOptions, overrides, readOnly, displayMode],
	);

	// The validation engine: default rules (mandatory + JSON-Schema + data-type)
	// plus a custom rule per <NowField validate>. Swapping
	// createValidationEngine for a shared engine is the single change point.
	const engine = useMemo(() => {
		const e = createValidationEngine();
		for (const [name, override] of Object.entries(overrides.byName)) {
			if (override.props.validate)
				e.use(customFieldRule(name, override.props.validate));
		}
		return e;
	}, [overrides]);

	const ctxValue = useMemo(
		() => ({
			schema,
			ui,
			data: currentData,
			displayValues,
			setValue,
			table: glideTable,
			sysId: glideSysId,
			mode,
		}),
		[
			schema,
			ui,
			currentData,
			displayValues,
			setValue,
			glideTable,
			glideSysId,
			mode,
		],
	);

	// Submit flow — event-style:
	//   1. await consumer onSubmit (if any) with { data, preventDefault }
	//   2. if defaultSave exists and preventDefault wasn't called, run it
	//
	// Render a Save button whenever either a consumer onSubmit or a
	// defaultSave is wired.
	const hasSubmit = !!onSubmit || !!defaultSave;
	const [submitting, setSubmitting] = useState(false);
	const [submitError, setSubmitError] = useState<GlideWriteError | null>(null);

	// Consumer-facing setters (exposed on the submit event) merge/append instead
	// of replacing outright, so several independent checks in one `onSubmit` can
	// each report their own errors without clobbering one another.
	const mergeFieldErrors = useCallback((errors: Record<string, string[]>) => {
		setFieldErrors((prev) => ({ ...prev, ...errors }));
	}, []);
	/** Consumer-supplied form-level text, published into the action bucket. */
	const appendFormMessages = useCallback(
		(added: ValidationFormMessage[]) => {
			addMessages(
				"action",
				added.map((m) => ({ level: m.level, text: m.message })),
			);
		},
		[addMessages],
	);
	/** What the rules that ran said, in their own words. */
	const addSessionMessages = useCallback(
		(rule: ValidationFormMessage[] | undefined) => {
			if (!rule?.length) return;
			addMessages(
				"session",
				rule.map((m) => ({ level: m.level, text: m.message })),
			);
		},
		[addMessages],
	);

	// Messages the server sent with the record, republished whenever a load or
	// reload replaces them. `set` rather than `add`: five reloads leave one batch.
	useEffect(() => {
		setMessages(
			"load",
			serverMessages.map(
				(m): MessageInput => ({
					operation: "load",
					level: m.level,
					text: m.message,
				}),
			),
		);
	}, [setMessages, serverMessages]);

	// Validate one field by name through the engine (exposed on the submit event).
	const validateFieldByName = useCallback(
		async (name: string): Promise<string[]> => {
			const field = validationFields.find((f) => f.name === name);
			if (!field) {
				throw new UnknownFieldError(
					`validateField: no field named "${name}" in this form`,
				);
			}
			return engine.validateField(toFieldContext(field, currentData));
		},
		[engine, validationFields, currentData],
	);

	const handleSubmit = useCallback(
		async (e: FormEvent) => {
			e.preventDefault();
			if (!hasSubmit) return;
			setSubmitting(true);
			setSubmitError(null);
			try {
				// Built-in validation first; block the submit (and default save) if
				// invalid. onSubmit only runs once this passes.
				const validation = await engine.validateForm(
					validationFields,
					currentData,
				);
				setFieldErrors(validation.fieldErrors);
				// A new attempt starts both batches over, which is also what brings
				// back anything the user dismissed from the last one.
				setMessages(
					"action",
					validation.formMessages.map(
						(m): MessageInput => ({
							operation: "validate",
							level: m.level,
							text: m.message,
						}),
					),
				);
				setMessages("session", []);
				if (!validation.valid) return;

				let defaultPrevented = false;
				if (onSubmit) {
					await onSubmit({
						data: currentData,
						preventDefault: () => {
							defaultPrevented = true;
						},
						validateField: validateFieldByName,
						validateForm: () =>
							engine.validateForm(validationFields, currentData),
						setFieldErrors: mergeFieldErrors,
						setFormMessages: appendFormMessages,
					});
				}
				if (!defaultPrevented && defaultSave) {
					const outcome = await defaultSave(currentData);
					// The row was saved but the server didn't keep everything it was
					// sent — a business rule recalculated or rejected some fields. Say
					// so: the write looks like a success on the wire, so this is the
					// only signal the user gets that their input was discarded.
					if (outcome) {
						if (Object.keys(outcome.fieldErrors).length > 0)
							mergeFieldErrors(outcome.fieldErrors);
						addSessionMessages(outcome.serverMessages);
						if (outcome.replacedFields.length > 0) {
							addMessages("action", [
								{
									operation: "save",
									level: "caution",
									text: `Saved, but the server replaced what you entered for: ${outcome.replacedFields
										.map((name) => labelForField(validationFields, name))
										.join(", ")}`,
								},
							]);
						}
					}
				}
				// A resolved onSubmit/defaultSave means the save succeeded (a throw
				// would have skipped straight to the catch below) — what was just
				// saved is the new baseline. In table mode this is redundant with
				// (but harmless alongside) the rebase GlideBackedForm does once its
				// post-save reload lands.
				rebaseDirty(currentData);
			} catch (err) {
				// A typo'd validateField() name is a programmer error, not a submit
				// failure — rethrow so it's loud in the console instead of hiding
				// behind a generic submitError banner the end user would see.
				if (err instanceof UnknownFieldError) throw err;
				// Normalize so the banner shows the user-safe reason (e.g. "This change
				// was blocked by a rule on the server.") instead of the transport
				// layer's "Request failed with status code 403".
				const writeError = toGlideWriteError(err);
				setSubmitError(writeError);
				// The outcome of the save, alongside whatever the rule said itself.
				addMessages("action", [
					{
						operation: "save",
						level: "negative",
						text: writeError.message,
						...(writeError.detail ? { detail: writeError.detail } : {}),
					},
				]);
				addSessionMessages(writeError.serverMessages);
			} finally {
				setSubmitting(false);
			}
		},
		[
			hasSubmit,
			onSubmit,
			defaultSave,
			currentData,
			engine,
			validationFields,
			validateFieldByName,
			mergeFieldErrors,
			appendFormMessages,
			addSessionMessages,
			setMessages,
			addMessages,
			rebaseDirty,
		],
	);

	// Delete flow — mirrors submit: await the consumer intercept (if any), then
	// run the auto-wired Glide delete unless prevented, then fire onDeleted.
	const hasDelete = !!onDelete || (deletable && !!defaultDelete);
	const deleteHandler = useMemo(() => {
		if (!hasDelete) return undefined;
		return async () => {
			let defaultPrevented = false;
			if (onDelete) {
				await onDelete({
					data: currentData,
					preventDefault: () => {
						defaultPrevented = true;
					},
				});
			}
			if (!defaultPrevented && defaultDelete) {
				// Shown before `onDeleted` navigates: a consumer that replaces the
				// form immediately should read these itself instead.
				setMessages("session", []);
				addSessionMessages(await defaultDelete());
			}
			onDeleted?.();
		};
	}, [
		hasDelete,
		onDelete,
		defaultDelete,
		onDeleted,
		currentData,
		addSessionMessages,
		setMessages,
	]);

	// Context handed to every action handler/predicate.
	const actionCtx = useMemo<FormActionContext>(
		() => ({
			data: currentData,
			mode,
			table: glideTable,
			sysId: glideSysId,
			reload: reload ?? (async () => {}),
		}),
		[currentData, mode, glideTable, glideSysId, reload],
	);

	// Resolve the footer set: an explicit `actions` prop wins; otherwise build
	// the mode-aware defaults from the wired handlers.
	const resolvedActions = useMemo(
		() =>
			actions ??
			buildDefaultActions({
				hasSubmit,
				onDelete: deleteHandler,
				onCancel,
				extraActions,
				submitLabel,
				deleteLabel,
				cancelLabel,
			}),
		[
			actions,
			hasSubmit,
			deleteHandler,
			onCancel,
			extraActions,
			submitLabel,
			deleteLabel,
			cancelLabel,
		],
	);

	const visibleActions = useMemo(
		() => resolvedActions.filter((a) => !a.hidden?.(actionCtx)),
		[resolvedActions, actionCtx],
	);

	// Which non-submit action is currently running (drives its busy label and
	// disables the rest). The submit action uses `submitting` instead.
	const [busyAction, setBusyAction] = useState<string | null>(null);
	const busy = submitting || busyAction !== null;

	// Actually run an action's handler, tracking busy state + surfacing errors.
	const executeAction = useCallback(
		async (action: FormAction) => {
			if (!action.onClick) return;
			setBusyAction(action.name);
			// A new attempt supersedes the last ui-action outcome, not a
			// validation summary or a save's — those aren't this action's to clear.
			removeMessages("action", (m) => m.operation === "ui-action");
			try {
				await action.onClick(actionCtx);
			} catch (err) {
				// Normalized, not stringified: `err.message` alone drops the rule's
				// own reason, and a blocked delete arrives here rather than in
				// handleSubmit.
				const writeError = toGlideWriteError(err);
				addMessages("action", [
					{
						operation: "ui-action",
						level: "negative",
						text: writeError.message,
						...(writeError.detail ? { detail: writeError.detail } : {}),
					},
				]);
				addSessionMessages(writeError.serverMessages);
			} finally {
				setBusyAction(null);
			}
		},
		[actionCtx, addSessionMessages, addMessages, removeMessages],
	);

	// The action awaiting confirmation (drives the <AlertDialog> below). An
	// action with `confirm` opens the dialog first; everything else runs
	// immediately.
	const [confirming, setConfirming] = useState<FormAction | null>(null);
	const runAction = useCallback(
		(action: FormAction) => {
			if (!action.onClick) return;
			if (action.confirm) {
				setConfirming(action);
				return;
			}
			void executeAction(action);
		},
		[executeAction],
	);
	const confirmPrompt = confirming ? resolveConfirm(confirming) : null;

	// Stable id so a submit button rendered outside the <form> (e.g. a header
	// bar via <NowFormActions>) can associate via `form={formId}`.
	const formId = useId();

	// The single source of truth shared by the footer bar and any external
	// <NowFormActions>. Provided to descendants below and — when a
	// <NowFormProvider> wraps this form — published up to it so bars
	// rendered outside the form can bind to it.
	const formActionsValue = useMemo<FormActionsValue>(
		() => ({
			actions: visibleActions,
			runAction,
			actionCtx,
			submitting,
			busyAction,
			busy,
			submitError,
			formId,
		}),
		[
			visibleActions,
			runAction,
			actionCtx,
			submitting,
			busyAction,
			busy,
			submitError,
			formId,
		],
	);

	const messagesRegistry = useFormMessagesRegistry();
	// Same publish-up as the action state below, and for the same reason: the
	// `actionbar` renderer may be a <NowFormActions> mounted outside this subtree.
	useEffect(() => {
		messagesRegistry?.register(messages);
	}, [messagesRegistry, messages]);
	useEffect(() => () => messagesRegistry?.register(null), [messagesRegistry]);

	const actionsRegistry = useFormActionsRegistry();
	// Publish the current value up to the nearest provider on every change (no
	// null gap), and clear the registration only when this form unmounts.
	useEffect(() => {
		actionsRegistry?.register(formActionsValue);
	}, [actionsRegistry, formActionsValue]);
	useEffect(() => () => actionsRegistry?.register(null), [actionsRegistry]);

	// Dirty state, published the same way as actions above but through its own
	// context/registry (see FormDirtyContext) so a consumer that only wants
	// isDirty isn't pulled into the action-bar API.
	const formDirtyValue = useMemo<FormDirtyValue>(
		() => ({ isDirty, dirtyFields }),
		[isDirty, dirtyFields],
	);
	const dirtyRegistry = useFormDirtyRegistry();
	useEffect(() => {
		dirtyRegistry?.register(formDirtyValue);
	}, [dirtyRegistry, formDirtyValue]);
	useEffect(() => () => dirtyRegistry?.register(null), [dirtyRegistry]);

	// Use section layout when:
	//   - not in selective mode (markup is the layout in that case)
	//   - ui.layout.sections is populated (Glide loader does this; BYO can too)
	const sections =
		!selective && ui.layout?.sections?.length ? ui.layout.sections : null;

	// ServiceNow form sections split two ways: the primary section has an
	// empty internal `caption` and renders inline at the top; sections with
	// a caption render below it. A single captioned section renders as a
	// named fieldset; two or more become a tab group (matching the platform
	// form layout).
	const primarySections = useMemo(
		() => (sections ? sections.filter((s) => !s.caption?.trim()) : []),
		[sections],
	);
	const tabSections = useMemo(
		() => (sections ? sections.filter((s) => s.caption?.trim()) : []),
		[sections],
	);

	const renderField = (name: string) => {
		const props = (schema.properties ?? {}) as Record<string, JSONSchema7>;
		const prop = props[name];
		if (!prop) {
			console.warn(
				`[ui-components] Section layout references "${name}" but it's not in the schema. Skipping.`,
			);
			return null;
		}
		const required = Array.isArray(schema.required)
			? schema.required.includes(name)
			: false;
		const field: FieldSpec = {
			name,
			schema: prop,
			required,
			ui: ui.fields?.[name],
		};
		return (
			<FieldRenderer
				key={name}
				field={field}
				override={overrides.byName[name]}
				value={currentData[name]}
				displayValue={displayValues[name]}
				setValue={setValue}
				formReadOnly={readOnly || busy}
				formDisplayMode={displayMode}
				errors={fieldErrors[name]}
				onOptionsChange={setFieldOptions}
			/>
		);
	};

	const renderSectionRows = (section: (typeof primarySections)[number]) => (
		<div className="ds-form__section-rows">
			{section.rows.map((row, rIdx) => (
				<div
					key={rIdx}
					className="ds-form__row"
					style={{
						gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr))`,
					}}
				>
					{row.map((cell, cIdx) => (
						<div key={cIdx} className="ds-form__cell">
							{cell.fields.map(renderField)}
						</div>
					))}
				</div>
			))}
		</div>
	);

	// Stable Radix tab value per section (sysId, falling back to caption).
	const tabValue = (section: (typeof tabSections)[number], idx: number) =>
		section.sysId || section.caption || String(idx);

	return (
		<FormMessagesContext.Provider value={messages}>
			<FormContext.Provider value={ctxValue}>
				<FormDirtyContext.Provider value={formDirtyValue}>
					<FormActionsContext.Provider value={formActionsValue}>
						<form
							id={formId}
							className={`ds-form${className ? ` ${className}` : ""}`}
							onSubmit={handleSubmit}
							noValidate
						>
							{/* One renderer per placement; the service decides what lands where. */}
							<FormMessages offers="top" className="ds-form__messages" />
							{sections ? (
								<>
									{primarySections.map((section, sIdx) => (
										<fieldset
											key={section.sysId || sIdx}
											className="ds-form__section"
										>
											{renderSectionRows(section)}
										</fieldset>
									))}
									{tabSections.length === 1 && (
										<fieldset
											key={tabSections[0].sysId || "section-1"}
											className="ds-form__section"
										>
											<legend className="ds-form__section-caption">
												{tabSections[0].captionDisplay}
											</legend>
											{renderSectionRows(tabSections[0])}
										</fieldset>
									)}
									{tabSections.length > 1 && (
										<Tabs defaultValue={tabValue(tabSections[0], 0)}>
											<TabsList>
												{tabSections.map((section, tIdx) => (
													<TabsTrigger
														key={section.sysId || tIdx}
														value={tabValue(section, tIdx)}
													>
														{section.captionDisplay}
													</TabsTrigger>
												))}
											</TabsList>
											{tabSections.map((section, tIdx) => (
												<TabsContent
													key={section.sysId || tIdx}
													value={tabValue(section, tIdx)}
												>
													{renderSectionRows(section)}
												</TabsContent>
											))}
										</Tabs>
									)}
								</>
							) : (
								fields.map((field) => (
									<FieldRenderer
										key={field.name}
										field={field}
										override={overrides.byName[field.name]}
										value={currentData[field.name]}
										displayValue={displayValues[field.name]}
										setValue={setValue}
										formReadOnly={readOnly || busy}
										formDisplayMode={displayMode}
										errors={fieldErrors[field.name]}
										onOptionsChange={setFieldOptions}
									/>
								))
							)}
							<FormMessages offers="bottom" className="ds-form__messages" />
							{/* Footer bar — reads the same context as any external
						    <NowFormActions>. `hideActions` suppresses it while still
						    publishing the actions for a header/toolbar to render. */}
							{!hideActions && <NowFormActions />}
						</form>
						{/* NotificationStack portals this to <body>, so the form's own
					    overflow and transforms can't clip a floating message. */}
						<FormMessages offers="toast" />
						{/* Confirmation for any action with `confirm` (e.g. the built-in
					    Delete) — a real dialog rather than window.confirm. Portaled, so
					    it works even when the triggering button is an external
					    <NowFormActions> in a header. */}
						<AlertDialog
							open={confirming !== null}
							onOpenChange={(open) => {
								if (!open) setConfirming(null);
							}}
						>
							{confirmPrompt && (
								<AlertDialogContent>
									<AlertDialogTitle>{confirmPrompt.title}</AlertDialogTitle>
									{confirmPrompt.description && (
										<AlertDialogDescription>
											{confirmPrompt.description}
										</AlertDialogDescription>
									)}
									<AlertDialogFooter>
										<AlertDialogCancel asChild>
											<Button variant="secondary">
												{confirmPrompt.cancelLabel}
											</Button>
										</AlertDialogCancel>
										<AlertDialogAction asChild>
											<Button
												variant={confirmPrompt.confirmVariant}
												onClick={() => {
													const action = confirming;
													setConfirming(null);
													if (action) void executeAction(action);
												}}
											>
												{confirmPrompt.confirmLabel}
											</Button>
										</AlertDialogAction>
									</AlertDialogFooter>
								</AlertDialogContent>
							)}
						</AlertDialog>
					</FormActionsContext.Provider>
				</FormDirtyContext.Provider>
			</FormContext.Provider>
		</FormMessagesContext.Provider>
	);
}

function FieldRenderer({
	field,
	override,
	value,
	displayValue,
	setValue,
	formReadOnly,
	formDisplayMode,
	errors,
	onOptionsChange,
}: {
	field: FieldSpec;
	override: FieldOverride | undefined;
	value: unknown;
	displayValue: string | undefined;
	setValue: (name: string, value: unknown) => void;
	formReadOnly: boolean;
	formDisplayMode: "edit" | "display";
	/** Validation errors for this field (from the last submit attempt). */
	errors?: string[];
	/** Reports a dependent-choice field's live, re-fetched option list. */
	onOptionsChange?: (name: string, options: Option[]) => void;
}) {
	const hasErrors = !!errors && errors.length > 0;
	// Stable across re-renders for the lifetime of this field (same Fiber, kept
	// by the `key={name}` on the caller's `<FieldRenderer>`), and unique across
	// however many `<NowForm>` instances share one React root — React's own
	// caveat on `useId()` is that ids from *different* roots can collide unless
	// each root sets its own `identifierPrefix`, which is on the app to do.
	const fieldId = useId();
	// Stable across re-renders (unlike an inline arrow in `ctx`) so the
	// dependent-choice `useEffect` in Select/Radio that depends on it doesn't
	// re-fire on every unrelated keystroke elsewhere in the form.
	const setOptions = useCallback(
		(options: Option[]) => onOptionsChange?.(field.name, options),
		[onOptionsChange, field.name],
	);
	const ctx = {
		name: field.name,
		schema: field.schema,
		ui: applyFormDefaults(
			mergeUi(field.ui, override?.props),
			formReadOnly,
			formDisplayMode,
		),
		value,
		setValue: (next: unknown) => setValue(field.name, next),
		displayValue,
		required: field.required,
		errors: hasErrors ? errors : undefined,
		setOptions,
	};

	let content: ReactNode;
	if (override?.props.render) {
		content = override.props.render(ctx);
	} else if (isDisplayMode(ctx)) {
		// Display mode short-circuits every widget to a flat label/value view, so
		// the rendering is uniform across field types (text, choice, boolean, …).
		content = (
			<FieldWrapper ctx={ctx}>
				<ReadOnlyValue value={displayStringOf(ctx)} name={ctx.name} />
			</FieldWrapper>
		);
	} else {
		content = dispatchWidget(ctx.schema, ctx.ui)(ctx);
	}

	// One id namespace for this field, shared by its label, its hint (kept in
	// the DOM for aria-describedby even while the tooltip is closed), and its
	// error list — so `Input`/`Textarea`/`Select`/`Typeahead` can wire their own
	// `id`/`aria-describedby`/`aria-invalid` from context instead of every
	// widget threading `ctx.errors` through by hand.
	const hintId = hintOf(ctx) ? `${fieldId}-hint` : undefined;
	const errorId = hasErrors ? `${fieldId}-error` : undefined;
	const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

	// Group the control and its messages so the form's inter-field gap sits
	// around the pair, not between them — the errors read as part of the field.
	// The messages live outside the widget's own wrapper so they surface for
	// every widget uniformly (including those that render their own wrapper).
	return (
		<FieldA11yContext.Provider
			value={{ id: fieldId, hintId, describedBy, invalid: hasErrors }}
		>
			<div className="ds-form__field-group">
				{content}
				{hasErrors && (
					<div
						id={errorId}
						className="ds-form__field-errors"
						data-field-error={field.name}
						role="alert"
					>
						{errors.map((msg, i) => (
							<p key={i} className="ds-form__field-error">
								{msg}
							</p>
						))}
					</div>
				)}
			</div>
		</FieldA11yContext.Provider>
	);
}

/* ─── helpers ─── */

/**
 * The label a user would recognize for a field, for messages that name fields.
 * Same precedence the validation engine's summaries use: `ui:title`, then the
 * schema title, then the raw field name as a last resort.
 */
function labelForField(fields: FieldSpec[], name: string): string {
	const field = fields.find((f) => f.name === name);
	if (!field) return name;
	return (
		(field.ui?.["ui:title"] as string | undefined) ??
		field.schema.title ??
		field.name
	);
}

function extractOverrides(children: ReactNode): {
	order: string[];
	byName: Record<string, FieldOverride>;
} {
	const order: string[] = [];
	const byName: Record<string, FieldOverride> = {};
	Children.forEach(children, (child) => {
		if (!isValidElement(child)) return;
		if ((child as ReactElement).type !== NowField) return;
		const props = child.props as NowFieldProps;
		if (!props.name) {
			console.warn('[ui-components] <NowField> needs a "name" prop. Ignoring.');
			return;
		}
		if (props.name in byName) {
			console.warn(
				`[ui-components] Duplicate <NowField name="${props.name}">. Keeping the first.`,
			);
			return;
		}
		order.push(props.name);
		byName[props.name] = { props };
	});
	return { order, byName };
}

/**
 * Merge resolved UI options for a single field.
 *
 * Lower → higher precedence:
 *   (a) UI Schema `ui.fields[name]`
 *   (b) `uiOptions` prop on <NowField>
 *   (c) typed props on <NowField> (widget / label / placeholder / ...)
 */
function mergeUi(
	baseUi: UIOptions | undefined,
	overrideProps: NowFieldProps | undefined,
): UIOptions | undefined {
	if (!overrideProps) return baseUi;
	const { "ui:options": baseNestedOpts, ...baseRest } = baseUi ?? {};
	const { "ui:options": overrideNestedOpts, ...overrideRest } =
		overrideProps.uiOptions ?? {};
	const merged: UIOptions = { ...baseRest, ...overrideRest };
	if (baseNestedOpts || overrideNestedOpts) {
		merged["ui:options"] = {
			...(baseNestedOpts ?? {}),
			...(overrideNestedOpts ?? {}),
		};
	}
	if (overrideProps.widget !== undefined)
		merged["ui:widget"] = overrideProps.widget;
	if (overrideProps.label !== undefined)
		merged["ui:title"] = overrideProps.label;
	if (overrideProps.description !== undefined)
		merged["ui:description"] = overrideProps.description;
	if (overrideProps.placeholder !== undefined)
		merged["ui:placeholder"] = overrideProps.placeholder;
	if (overrideProps.readOnly !== undefined)
		merged["ui:readonly"] = overrideProps.readOnly;
	if (overrideProps.disabled !== undefined)
		merged["ui:disabled"] = overrideProps.disabled;
	if (overrideProps.rows !== undefined) {
		const opts =
			(merged["ui:options"] as Record<string, unknown> | undefined) ?? {};
		merged["ui:options"] = { ...opts, rows: overrideProps.rows };
	}
	return merged;
}

/**
 * Layer form-level `readOnly` / `displayMode` underneath a field's own UI
 * options: they set a default only when the field hasn't already specified
 * `ui:readonly` / `ui:displaymode`, so per-field settings (and
 * `<NowField>` overrides) always win.
 */
function applyFormDefaults(
	ui: UIOptions | undefined,
	formReadOnly: boolean,
	formDisplayMode: "edit" | "display",
): UIOptions | undefined {
	if (!formReadOnly && formDisplayMode === "edit") return ui;
	const next: UIOptions = { ...(ui ?? {}) };
	if (formReadOnly && next["ui:readonly"] === undefined)
		next["ui:readonly"] = true;
	if (formDisplayMode === "display" && next["ui:displaymode"] === undefined)
		next["ui:displaymode"] = "display";
	return next;
}
