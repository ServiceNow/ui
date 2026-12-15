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
 *     unless the consumer passes `actions.submit.onSubmit`.
 *   - The form renders a default Save button whenever a save is wired.
 *     Customize it via `actions.submit`.
 */

import { ExclamationTriangleIcon } from "@radix-ui/react-icons";
import {
	applyFormDefaults,
	createFormController,
	createValidationEngine,
	customFieldRule,
	displayStringOf,
	executeFormAction,
	type FieldSpec,
	type FormDeleteEvent,
	type FormErrorEvent,
	type FormOperation,
	type FormResultEvent,
	type FormSubmitEvent,
	fieldSpecOf,
	formActionStyleToVariant,
	hintOf,
	isDisplayMode,
	journalFieldsOf,
	mergeFieldUi,
	type Option,
	pickWidget,
	resolveConfirm,
	resolveFields,
	resolveStripMarkup,
	type SaveOutcome,
	serializeFormFields,
	toFormMessages,
	toPlatformActions,
	toSaveOutcome,
	type UISchema,
	UnknownFieldError,
	type ValidationFormMessage,
	walkSchema,
	withOptions,
} from "@servicenow/ui-sdk";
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
	useSyncExternalStore,
} from "react";
import { useBeforeUnload } from "../../hooks/useBeforeUnload";
import { useDataLookup } from "../../hooks/useDataLookup";
import { type DirtyFields, useDirtyFields } from "../../hooks/useDirtyFields";
import type {
	BucketOptions,
	FormMessageOptions,
} from "../../hooks/useFormMessages";
import {
	type MessageInput,
	useFormMessages,
} from "../../hooks/useFormMessages";
import { useGlideActions } from "../../hooks/useGlideActions";
import { useGlideDelete } from "../../hooks/useGlideDelete";
import { useGlideForm } from "../../hooks/useGlideForm";
import { useGlideSubmit } from "../../hooks/useGlideSubmit";
import type { ReactWidget } from "../../widget-types";
import { resolveWidget } from "../../widgets/index";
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
	type FormActionContext,
	type FormMode,
} from "./formActions";
import { NotificationMessage } from "./NotificationMessage";
import type { NowFieldProps } from "./NowField";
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
	type FormActionOverride,
	type FormActionsValue,
	NowFormActions,
	type NowFormActionsProps,
	useFormActions,
} from "./NowFormActions";
export { NowFormProvider } from "./NowFormProvider";

/**
 * Map a platform UI Action's style hint to a {@link ButtonVariant}. The SDK's
 * own helper, re-exported so consumers rendering their own action buttons
 * (e.g. from {@link useGlideActions}) don't each write this ternary by hand.
 */
export { formActionStyleToVariant };

/**
 * Everything about the form's footer actions, in one place — the three
 * built-ins, any custom actions alongside them, and what happens after any
 * of them completes.
 *
 * `submit`/`delete`/`cancel` each configure one built-in action without
 * replacing the others — there's no separate "full override" mode. To add a
 * custom action (e.g. "Assign to me") alongside the built-ins, use `custom`;
 * to remove a built-in entirely, set its `hideAction: true`.
 */
export type NowFormActionsConfig = {
	submit?: NowFormSubmitAction;
	delete?: NowFormDeleteAction;
	cancel?: NowFormCancelAction;
	/**
	 * Custom actions, rendered after the platform UI Actions and before Cancel
	 * and Save. `onSuccess` and `onError` don't fire for them.
	 */
	custom?: FormAction[];
	/**
	 * Called after a submit or a delete succeeds, including after `onSubmit`
	 * or `onDelete` calls `preventDefault()`. `event.operation` says which.
	 * Call `event.preventDefault()` to hide the form's follow-up messages.
	 */
	onSuccess?: (event: FormResultEvent) => void;
	/**
	 * Called after a submit or a delete throws. `event.operation` says which.
	 * Call `event.preventDefault()` to hide the form's `negative` banner.
	 */
	onError?: (event: FormErrorEvent) => void;
	/**
	 * Suppress the built-in footer action bar. The actions are still computed
	 * and published to the nearest {@link NowFormProvider}, so you can
	 * render them elsewhere (e.g. a header) with `<NowFormActions>`.
	 *
	 * @default false
	 */
	hideActions?: boolean;
};

/**
 * Configuration for the built-in submit ("Save"/"Create") action — see
 * {@link NowFormActionsConfig.submit}.
 */
export type NowFormSubmitAction = {
	/** @default "Save" ("Create" in create mode) */
	label?: string;
	/** @default "primary" */
	variant?: ButtonVariant;
	/**
	 * `true` removes Save from every bar, including an external
	 * `<NowFormActions>`. A button with `form={formId}` still submits.
	 */
	hideAction?: boolean;
	/**
	 * Submit intercept. Receives `{ data, preventDefault, validateField,
	 * validateForm, setFieldErrors, setFormMessages }`. The auto-wired
	 * default save (Glide, table mode) runs after this resolves UNLESS the
	 * consumer calls `preventDefault()`. Omit this to run the default with no
	 * intercept.
	 */
	onSubmit?: (event: NowFormSubmitEvent) => void | Promise<void>;
};

/**
 * Argument passed to a consumer's `actions.submit.onSubmit`. The built-in
 * validation (mandatory + JSON-Schema + data-type) has already passed by the
 * time this runs; the form's default save runs AFTER your handler resolves,
 * UNLESS you call `preventDefault()`. Async handlers are awaited first, so
 * the default never races your code.
 *
 * For custom form-wide validation, do it here: run your checks (optionally
 * reusing the engine via `validateField` / `validateForm`), surface messages
 * with `setFieldErrors` / `setFormMessages`, and `preventDefault()` to stop the
 * save.
 *
 * ```tsx
 * actions={{
 *   submit: {
 *     onSubmit: async (e) => {
 *       const msg = await checkAvailability(e.data.username);
 *       if (msg) { e.setFieldErrors({ username: [msg] }); e.preventDefault(); }
 *     },
 *   },
 * }}
 * ```
 *
 * - Throwing skips the default save and fires `onError`.
 * - `preventDefault()` still counts as success: `onSuccess` fires.
 * - `preventDefault()` is idempotent.
 * - In schema mode there's no default save, so `preventDefault` is a no-op.
 *
 * The SDK's `FormSubmitEvent`, shared with every framework adapter.
 */
export type NowFormSubmitEvent = FormSubmitEvent;

/**
 * Thrown by `validateField(name)` for a name not in this form — the SDK's
 * class, re-exported.
 */
export { UnknownFieldError };

/**
 * Configuration for the built-in Delete action — see
 * {@link NowFormActionsConfig.delete}.
 */
export type NowFormDeleteAction = {
	/** @default "Delete" */
	label?: string;
	/** @default "negative" */
	variant?: ButtonVariant;
	/**
	 * Explicit override for whether this action renders.
	 *   - Omit (`undefined`) to keep the default: shown when a delete is
	 *     wired (`onDelete` and/or the auto-wired default delete in table
	 *     mode), automatically hidden in create mode (there's no record yet).
	 *   - `false` forces it to show even in create mode.
	 *   - `true` always suppresses it, unconditionally.
	 */
	hideAction?: boolean;
	/**
	 * Delete intercept. Receives `{ data, preventDefault }`. In table mode
	 * the auto-wired Glide delete runs after this resolves unless you call
	 * `preventDefault()`. Runs only after the user confirms the built-in
	 * "Delete this record" dialog, so don't open a confirmation of your own
	 * here (that would confirm twice). Use the intercept to run a soft
	 * delete or replace the default entirely.
	 */
	onDelete?: (event: DeleteEvent) => void | Promise<void>;
};

/**
 * Argument passed to a consumer's `actions.delete.onDelete`. Mirrors
 * {@link NowFormSubmitEvent}: the form's default delete (Glide delete in
 * table mode) runs AFTER your handler resolves, UNLESS you call
 * `preventDefault()`. Your handler runs only after the user confirms the
 * built-in "Delete this record" dialog, so don't open a confirmation of your
 * own here (that would confirm twice). Use the intercept to run a soft
 * delete or replace the default entirely.
 *
 * The SDK's `FormDeleteEvent`, shared with every framework adapter.
 */
export type DeleteEvent = FormDeleteEvent;

/**
 * Configuration for the built-in Cancel action — see
 * {@link NowFormActionsConfig.cancel}.
 */
export type NowFormCancelAction = {
	/** @default "Cancel" */
	label?: string;
	/** @default "secondary" */
	variant?: ButtonVariant;
	/** `true` hides Cancel even when `onCancel` is set. */
	hideAction?: boolean;
	/** Cancel renders only when this is set. The form doesn't reset values. */
	onCancel?: () => void;
};

/** Which operation completed or failed — see {@link NowFormActionsConfig.onSuccess}/{@link NowFormActionsConfig.onError}. */
export type { FormErrorEvent, FormOperation, FormResultEvent };

/**
 * Props accepted in both modes.
 */
export type NowFormCommonProps = {
	/**
	 * Show only the fields listed in `<NowField>` children, in markup order.
	 * @default false
	 */
	selective?: boolean;
	/** Extra class on the `<form>` element. */
	className?: string;
	/**
	 * Everything about the footer actions — see {@link NowFormActionsConfig}.
	 */
	actions?: NowFormActionsConfig;
	/**
	 * The form's mode:
	 *   - `"create"` / `"edit"`: editable. `"create"` hides Delete.
	 *   - `"readonly"`: read-only fields. Save and Delete are hidden.
	 *   - `"display"`: label/value text and no actions.
	 *
	 * @default "edit" (table mode: derived from `sysId`)
	 */
	mode?: FormMode;
	/**
	 * Where this form's messages render, and how each kind is treated — see
	 * {@link FormMessageOptions}. `onMessage` there is also the hook for
	 * observing, suppressing or retargeting any single message.
	 */
	messageOptions?: FormMessageOptions;
	/**
	 * Keep a message's text (load/session/action) exactly as the server/rule
	 * sent it, including any `<b>`/`<a>`-style markup. A per-bucket
	 * `messageOptions.*.stripMarkup` wins over this prop.
	 *
	 * This form always renders message text as plain, auto-escaped React
	 * children — never as HTML — so turning this on can't execute a script by
	 * itself. It's for keeping the literal markup characters visible (e.g.
	 * surfacing a rule's own formatting hints) or for a consumer that reads
	 * `message.text` back out via `onMessage`/`messageOptions` and renders it
	 * somewhere else. **If that downstream use ever interprets the text as
	 * HTML** (e.g. `dangerouslySetInnerHTML`, or piping it into another
	 * renderer that does), sanitize it first (e.g. with DOMPurify) — its
	 * source can be influenced by user-entered data. Logs a console reminder
	 * when enabled.
	 *
	 * @default false
	 */
	allowDangerousMarkup?: boolean;
	/**
	 * Map a widget name, `format`, or `type` to a widget component for this
	 * `<NowForm>` — the way to plug in custom widgets or replace a built-in one.
	 * A field with a `ui:widget` (or `<NowField widget>`) looks up that name
	 * only; any other field looks up its `format`, then its `type` (e.g.
	 * `{ rating: MyRating, boolean: MyToggle, date: MyDatePicker }`). Fields
	 * with no match use the built-in widgets. `<NowField render>` still wins.
	 */
	widgetMap?: Record<string, ReactWidget>;
	/**
	 * `<NowField>` markers. The form reads direct children only, not markers
	 * inside fragments, and renders no other children.
	 */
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
	 * inserts on save. Changing it reloads the form and drops unsaved edits.
	 */
	sysId?: string;
	/**
	 * Called with the new sys_id after an insert. The form stays in create
	 * mode, so update `sysId` here or the next Save inserts again.
	 */
	onCreated?: (sysId: string) => void;
	/**
	 * Form view (e.g. `"default"`, `"mobile"`, `"esc"`). Wires through to
	 * the GraphQL `view` variable on `nowUiForm`. Falls back to the
	 * platform default when omitted.
	 */
	view?: string;
	/**
	 * Skip the record's platform UI Actions (Resolve, etc.) and show only the
	 * built-in Save/Delete/Cancel. By default they are fetched —
	 * condition/ACL-filtered server-side — and rendered alongside the built-in
	 * actions; set this to avoid the extra round-trip.
	 */
	hidePlatformActions?: boolean;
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
	/** UI Schema layered on top: per-field options and an optional section layout. */
	ui?: UISchema;
	/** Controlled values. Pass `onChange` too, or the form ignores edits. */
	data?: Record<string, unknown>;
	/** Uncontrolled initial values, read once on mount. */
	defaultData?: Record<string, unknown>;
	/** Fires on every field edit with the next data and the field that changed. */
	onChange?: (
		data: Record<string, unknown>,
		change: { field: string; value: unknown },
	) => void;
	/** Labels for reference fields, keyed by field name. */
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

function GlideBackedForm(props: NowFormTableProps) {
	const {
		table,
		sysId,
		onCreated,
		view,
		hidePlatformActions = false,
		actions,
		mode,
		selective,
		className,
		messageOptions,
		allowDangerousMarkup,
		widgetMap,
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
		() => journalFieldsOf(form?.schema),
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
	const combinedActions = hidePlatformActions ? null : (form?.actions ?? null);
	const needsActionFallback =
		!hidePlatformActions && !!form && combinedActions === null;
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
				const outcome = toSaveOutcome({
					...result,
					fieldErrors: result.fieldWriteErrors,
				});
				if (result.sysId) onCreated?.(result.sysId);
				return outcome;
			}
			// Reload even on a partial save: the row WAS written, so the server is
			// now authoritative, and re-reading is how the form picks up correctly
			// typed values for whatever a business rule replaced. (The raw
			// `serverValues` are strings; the loader coerces them per field type.)
			await reload();
			return toSaveOutcome({
				...result,
				fieldErrors: result.fieldWriteErrors,
			});
		},
		[submit, reload, isCreate, onCreated],
	);

	// Default delete: hit the Glide delete endpoint. The form composes this with
	// a consumer `onDelete` intercept; `onSuccess`/`onError` fire after.
	const deleteRecord = useCallback(async () => remove(), [remove]);

	// Map the server-fetched platform UI Actions (Resolve, etc.) into the form's
	// action model. Save/update/delete verbs are dropped — the built-in
	// Save/Delete own those — so this surfaces the table-specific extras. A
	// server action POSTs the current edits to the UI-action endpoint, then
	// reloads the record + the action set (conditions re-evaluate). A client
	// action has no scripting sandbox here, so it defers to `onClientAction`.
	const platformExtraActions = useMemo<FormAction[]>(
		() =>
			toPlatformActions(uiActions?.buttons, async (a, ctx) => {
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
			}),
		[
			uiActions,
			table,
			loadSysId,
			displayValues,
			encodedRecord,
			reload,
			needsActionFallback,
			reloadFallbackActions,
			instance,
		],
	);

	const derivedMode: FormMode = mode ?? (isCreate ? "create" : "edit");

	// Messages the server attached to this form load (scope conflicts, the
	// record's last error). Not business-rule output — see `toFormMessages`.
	// `stripMarkup` is passed down because core strips on the read path: opting
	// out later can't recover markup already gone. An explicit per-bucket
	// setting always wins over the form-wide `allowDangerousMarkup` default.
	const loadStripMarkup = resolveStripMarkup(
		messageOptions?.load?.stripMarkup,
		allowDangerousMarkup,
	);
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
	if (!isCreate && (!form.meta.isValid || !form.meta.canRead)) {
		return (
			<NotificationMessage level="negative">
				Record not found
			</NotificationMessage>
		);
	}

	return (
		<SchemaDrivenForm
			schema={form.schema}
			ui={form.ui}
			data={data}
			onChange={handleChange}
			displayValues={displayValues}
			dirty={dirty}
			defaultSave={saveAndRefresh}
			defaultDelete={deleteRecord}
			reload={reload}
			actions={actions}
			platformExtraActions={platformExtraActions}
			mode={derivedMode}
			selective={selective}
			className={className}
			messageOptions={messageOptions}
			allowDangerousMarkup={allowDangerousMarkup}
			widgetMap={widgetMap}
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
type DefaultSaveOutcome = SaveOutcome;

/**
 * Internal props the table-mode wrapper threads through:
 *   - `glideTable` / `glideSysId` — context for reference lookups
 *   - `defaultSave` — the auto-wired Glide save. Runs after a consumer
 *     `actions.submit.onSubmit` resolves, unless that handler called
 *     `preventDefault()`.
 *   - `defaultDelete` — the auto-wired Glide delete, composed with
 *     `actions.delete.onDelete`.
 *   - `reload` — re-fetch the record; exposed to action handlers.
 *   - `platformExtraActions` — the record's platform UI Actions (Resolve,
 *     etc.), merged with the consumer's own `actions.custom`.
 */
type SchemaDrivenFormProps = NowFormSchemaProps & {
	glideTable?: string;
	glideSysId?: string;
	defaultSave?: (
		data: Record<string, unknown>,
	) => Promise<DefaultSaveOutcome | undefined>;
	/** Resolves with what the rules that ran said while allowing the delete. */
	defaultDelete?: () => Promise<ValidationFormMessage[]>;
	reload?: () => Promise<void>;
	platformExtraActions?: FormAction[];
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
		actions: actionsConfig,
		platformExtraActions,
		mode = "edit",
		messageOptions,
		allowDangerousMarkup = false,
		widgetMap,
		glideTable,
		glideSysId,
		defaultSave,
		defaultDelete,
		reload,
		serverMessages = [],
		dirty: dirtyProp,
		children,
	} = props;

	// Pull the built-in actions' own config out once; everything below reads
	// from these instead of re-deriving `actionsConfig?.x?.y` each time.
	const submitConfig = actionsConfig?.submit;
	const deleteConfig = actionsConfig?.delete;
	const cancelConfig = actionsConfig?.cancel;
	const onSubmit = submitConfig?.onSubmit;
	const onDelete = deleteConfig?.onDelete;
	const onCancel = cancelConfig?.onCancel;
	const onSuccess = actionsConfig?.onSuccess;
	const onError = actionsConfig?.onError;
	const hideActions = actionsConfig?.hideActions ?? false;

	// Default the submit label to the mode: "Create" for a new record, "Save"
	// when editing. An explicit `actions.submit.label` always wins.
	const submitLabel =
		submitConfig?.label ?? (mode === "create" ? "Create" : "Save");
	const deleteLabel = deleteConfig?.label ?? "Delete";
	const cancelLabel = cancelConfig?.label ?? "Cancel";

	const formReadOnly = mode === "readonly";
	const formDisplayMode: "edit" | "display" =
		mode === "display" ? "display" : "edit";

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

	// `allowDangerousMarkup` sets the fallback `stripMarkup` for every bucket
	// that doesn't already say so explicitly — an explicit per-bucket setting
	// always wins.
	const effectiveMessageOptions = useMemo<
		FormMessageOptions | undefined
	>(() => {
		if (!allowDangerousMarkup) return messageOptions;
		const keepMarkup = (b?: BucketOptions): BucketOptions => ({
			...b,
			stripMarkup: resolveStripMarkup(b?.stripMarkup, allowDangerousMarkup),
		});
		return {
			...messageOptions,
			load: keepMarkup(messageOptions?.load),
			session: keepMarkup(messageOptions?.session),
			action: keepMarkup(messageOptions?.action),
		};
	}, [allowDangerousMarkup, messageOptions]);

	useEffect(() => {
		if (!allowDangerousMarkup) return;
		console.warn(
			"[ui] <NowForm allowDangerousMarkup> is on: form/session/" +
				"server message text keeps any markup characters instead of having " +
				"them stripped. This form only ever renders that text as plain, " +
				"escaped React content, so it can't execute a script by itself — but " +
				"if you read `message.text` back out (e.g. via `onMessage`) and feed " +
				"it into something that DOES interpret HTML, sanitize it first (e.g. " +
				"with DOMPurify): its source can be influenced by user-entered data.",
		);
	}, [allowDangerousMarkup]);

	// One service per form, holding every form-level message and deciding which
	// placement it renders in.
	const messages = useFormMessages(effectiveMessageOptions);
	// The publishers are stable; `messages` changes on every publish, so an
	// effect that publishes must depend on these instead.
	const { set: setMessages } = messages;

	// The submit / delete / action pipelines, and the inline field errors they
	// produce, are the SDK's form controller; this component owns the values
	// and the rendering. Its config is replaced on every render (below, once
	// the fields and engine are known) — `setConfig` notifies nobody, so that's
	// safe mid-render, and each pipeline reads the config of the render the
	// user acted on.
	const [controller] = useState(() =>
		createFormController({
			messages,
			data: currentData,
			fields: [],
			engine: createValidationEngine(),
		}),
	);
	const { fieldErrors, submitting, submitError, busyAction } =
		useSyncExternalStore(
			controller.subscribe,
			controller.getState,
			controller.getState,
		);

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
			// the controller clears it too, along with a consumer's cross-field
			// setFormMessages(). Only those: what came back from a save, a delete
			// or a UI action reports what happened, and an edit doesn't make it
			// untrue.
			controller.noteEdit(name);
			onChange?.(next, { field: name, value });
		},
		[currentData, isControlled, onChange, controller, markDirty],
	);

	const overrides = useMemo(() => extractOverrides(children), [children]);

	const fields = useMemo<FieldSpec[]>(() => {
		if (selective) {
			if (overrides.order.length === 0) {
				console.warn(
					"[ui] <NowForm selective> has no <NowField> children, so it renders no fields.",
				);
			}
			return resolveFields(schema, ui, overrides.order);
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
	// (mode: "readonly" + any <NowField> override), so a field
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
					mergeFieldUi(f.ui, overrides.byName[f.name]?.props),
					formReadOnly,
					formDisplayMode,
				),
			})),
		[fields, fieldOptions, overrides, formReadOnly, formDisplayMode],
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

	controller.setConfig({
		messages,
		data: currentData,
		fields: validationFields,
		engine,
		onSubmit,
		defaultSave,
		onDelete,
		defaultDelete,
		onSuccess,
		onError,
		onSaved: rebaseDirty,
	});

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

	// Submit flow (see `FormController.submit`):
	//   1. built-in validation; an invalid form stops here
	//   2. await consumer onSubmit (if any) with { data, preventDefault }
	//   3. if defaultSave exists and preventDefault wasn't called, run it
	//   4. onSuccess / onError, then the form's own follow-up messages
	//
	// Render a Save button whenever either a consumer onSubmit or a
	// defaultSave is wired — except in "readonly", which always drops Save and
	// Delete (keeping Cancel and extra actions), and "display", which drops the
	// whole footer (see resolvedActions).
	const hasSubmit = !!onSubmit || !!defaultSave;
	const handleSubmit = useCallback(
		async (e: FormEvent) => {
			e.preventDefault();
			await controller.submit();
		},
		[controller],
	);

	// Delete flow — mirrors submit: await the consumer intercept (if any), then
	// run the auto-wired Glide delete unless prevented, then fire onSuccess/onError.
	// Whether the closure below gets built at all — separate from whether it's
	// ever rendered/reachable, which `hideAction` controls in resolvedActions.
	const hasDelete = !!onDelete || !!defaultDelete;
	const deleteHandler = useMemo(
		() => (hasDelete ? () => controller.deleteRecord() : undefined),
		[hasDelete, controller],
	);

	// Context handed to every action handler/predicate.
	// Lets a custom action's `onClick` report its own outcome through the
	// form's own message UI (see FormActionContext.addMessages) instead of
	// building separate UI for it. Tagged the same "ui-action" operation as
	// the controller's automatic failure banner, so `executeAction` clears both
	// together at the start of the next run of any custom or platform action
	// (they all share that tag), and a submit attempt replaces the whole
	// action bucket.
	const publishActionMessages = controller.addActionMessages;

	const actionCtx = useMemo<FormActionContext>(
		() => ({
			data: currentData,
			mode,
			table: glideTable,
			sysId: glideSysId,
			reload: reload ?? (async () => {}),
			addMessages: publishActionMessages,
		}),
		[currentData, mode, glideTable, glideSysId, reload, publishActionMessages],
	);

	// Platform actions (table mode) and the consumer's own `actions.custom`
	// both weave in between Save and Delete — neither replaces the other.
	const customActions = useMemo(
		() => [...(platformExtraActions ?? []), ...(actionsConfig?.custom ?? [])],
		[platformExtraActions, actionsConfig?.custom],
	);

	// Build the footer set from each built-in's own config — except in
	// "display", a pure record-view with no footer at all, where it collapses
	// to none regardless of what's wired. "readonly" keeps Cancel and any
	// extra actions, but always drops Save/Delete.
	const resolvedActions = useMemo(
		() =>
			mode === "display"
				? []
				: buildDefaultActions({
						hasSubmit,
						submitLabel,
						submitVariant: submitConfig?.variant,
						hideSubmit: mode === "readonly" ? true : submitConfig?.hideAction,
						onDelete: deleteHandler,
						deleteLabel,
						deleteVariant: deleteConfig?.variant,
						hideDelete: mode === "readonly" ? true : deleteConfig?.hideAction,
						onCancel,
						cancelLabel,
						cancelVariant: cancelConfig?.variant,
						hideCancel: cancelConfig?.hideAction,
						extraActions: customActions,
					}),
		[
			mode,
			hasSubmit,
			submitLabel,
			submitConfig?.variant,
			submitConfig?.hideAction,
			deleteHandler,
			deleteLabel,
			deleteConfig?.variant,
			deleteConfig?.hideAction,
			onCancel,
			cancelLabel,
			cancelConfig?.variant,
			cancelConfig?.hideAction,
			customActions,
		],
	);

	const visibleActions = useMemo(
		() => resolvedActions.filter((a) => !a.hidden?.(actionCtx)),
		[resolvedActions, actionCtx],
	);

	// Which non-submit action is currently running (drives its busy label and
	// disables the rest). The submit action uses `submitting` instead.
	const busy = submitting || busyAction !== null;

	// Actually run an action's handler, tracking busy state + surfacing errors.
	// A new attempt supersedes only its own last outcome — the built-in delete
	// action is tagged "delete" so it isn't cleared by, or clears, an unrelated
	// custom action's "ui-action".
	const executeAction = useCallback(
		(action: FormAction) => controller.executeAction(action, actionCtx),
		[controller, actionCtx],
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
		const field = fieldSpecOf(schema, ui, name);
		if (!field) {
			console.warn(
				`[ui] Section layout references "${name}" but it's not in the schema. Skipping.`,
			);
			return null;
		}
		return (
			<FieldRenderer
				key={name}
				field={field}
				override={overrides.byName[name]}
				value={currentData[name]}
				displayValue={displayValues[name]}
				setValue={setValue}
				formReadOnly={formReadOnly || busy}
				formDisplayMode={formDisplayMode}
				errors={fieldErrors[name]}
				onOptionsChange={setFieldOptions}
				widgetMap={widgetMap}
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
										formReadOnly={formReadOnly || busy}
										formDisplayMode={formDisplayMode}
										errors={fieldErrors[field.name]}
										onOptionsChange={setFieldOptions}
										widgetMap={widgetMap}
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
	widgetMap,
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
	/** Per-form format/type → widget overrides (see {@link NowFormCommonProps.widgetMap}). */
	widgetMap?: Record<string, ReactWidget>;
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
			mergeFieldUi(field.ui, override?.props),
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
		// A `widgetMap` entry wins over the built-ins (see `pickWidget` for the
		// lookup order).
		const mapped = pickWidget(widgetMap, ctx.schema, ctx.ui);
		content = (mapped || resolveWidget(ctx.schema, ctx.ui))(ctx);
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
								<ExclamationTriangleIcon aria-hidden="true" />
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

/** Matches any bundled copy of NowField; see the marker in NowField.tsx. */
function isNowField(type: unknown): boolean {
	return typeof type === "function" && Symbol.for("ui-react.NowField") in type;
}

function extractOverrides(children: ReactNode): {
	order: string[];
	byName: Record<string, FieldOverride>;
} {
	const order: string[] = [];
	const byName: Record<string, FieldOverride> = {};
	Children.forEach(children, (child) => {
		if (!isValidElement(child)) return;
		if (!isNowField((child as ReactElement).type)) return;
		const props = child.props as NowFieldProps;
		if (!props.name) {
			console.warn('[ui] <NowField> needs a "name" prop. Ignoring.');
			return;
		}
		if (props.name in byName) {
			console.warn(
				`[ui] Duplicate <NowField name="${props.name}">. Keeping the first.`,
			);
			return;
		}
		order.push(props.name);
		byName[props.name] = { props };
	});
	return { order, byName };
}
