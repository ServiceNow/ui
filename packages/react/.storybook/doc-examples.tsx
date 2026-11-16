/**
 * The `examples/` files, loaded as components so the docs pages can run them.
 *
 * Each file in `examples/` is embedded verbatim in the generated docs page for
 * its component (see `docs:generate` in package.json — markdown-autodocs copies
 * the source between the `MARKDOWN-AUTO-DOCS` markers in `docs/<Name>.md`).
 * ComponentDocsPage renders the same file above that snippet, so a page shows
 * the component working rather than only quoting it.
 *
 * The examples import this package by its published name, which resolves
 * inside Storybook only because of the aliases in scripts/examples-alias.mts.
 *
 * ## Why these are listed rather than globbed
 *
 * Two kinds of example must not be rendered here, and an `import.meta.glob`
 * can express neither in a way the compiler checks:
 *
 *  1. **Module-scope side effects.** `FieldWrapper.example.tsx` and
 *     `registry.example.tsx` call `registerWidget`/`setFallbackWidget` at
 *     module scope, against the single module-level registry in
 *     `src/registry.ts`. Merely importing them rewires widget resolution — and
 *     `setFallbackWidget` replaces the shipped fallback — for every story in
 *     the session, with no teardown. An eager glob runs that on preview load,
 *     before you navigate anywhere. They are absent below, which is the whole
 *     mechanism: there is no negation to keep in sync.
 *  2. **Examples that take props.** ComponentDocsPage renders `<Example />`
 *     with none, so a required prop means a crash (`useReferenceLookup` and
 *     `useDependentChoices` deref `ctx` immediately). The `satisfies` below
 *     makes that a `tsc` error instead: a prop-taking example is not
 *     assignable to `ComponentType<Record<string, never>>`.
 *
 * The cost is that a new example has to be added here to get a live preview —
 * it is no longer picked up automatically.
 *
 * A third kind — the examples that need a live instance — is listed normally
 * and swapped out per build rather than excluded; see {@link NEEDS_INSTANCE}.
 */
import type { ComponentType } from "react";
import AccordionExample from "../examples/Accordion.example";
import AlertDialogExample from "../examples/AlertDialog.example";
import AvatarExample from "../examples/Avatar.example";
import BadgeExample from "../examples/Badge.example";
import ButtonExample from "../examples/Button.example";
import CardExample from "../examples/Card.example";
import CheckboxExample from "../examples/Checkbox.example";
import ContextMenuExample from "../examples/ContextMenu.example";
import DialogExample from "../examples/Dialog.example";
import DropdownMenuExample from "../examples/DropdownMenu.example";
import HoverCardExample from "../examples/HoverCard.example";
import InputExample from "../examples/Input.example";
import NavigationMenuExample from "../examples/NavigationMenu.example";
import NowFieldExample from "../examples/NowField.example";
import NowFormExample from "../examples/NowForm.example";
import NowFormActionsExample from "../examples/NowFormActions.example";
import NowListExample from "../examples/NowList.example";
import PopoverExample from "../examples/Popover.example";
import ProgressExample from "../examples/Progress.example";
import RadioGroupExample from "../examples/RadioGroup.example";
import ReadOnlyValueExample from "../examples/ReadOnlyValue.example";
import ScrollAreaExample from "../examples/ScrollArea.example";
import SelectExample from "../examples/Select.example";
import SeparatorExample from "../examples/Separator.example";
import SliderExample from "../examples/Slider.example";
import SwitchExample from "../examples/Switch.example";
import TabsExample from "../examples/Tabs.example";
import TextareaExample from "../examples/Textarea.example";
import ToggleExample from "../examples/Toggle.example";
import TooltipExample from "../examples/Tooltip.example";
import TypeaheadExample from "../examples/Typeahead.example";
import useGlideListExample from "../examples/useGlideList.example";
import useGlideSubmitExample from "../examples/useGlideSubmit.example";
import {
	NowFormFixtureExample,
	NowListFixtureExample,
} from "./static-examples";

// Injected by main.ts: true only when `storybook dev` found a reachable instance.
declare const __INSTANCE_AVAILABLE__: boolean;

/**
 * An example ComponentDocsPage can render unattended: no required props, since
 * it is mounted as a bare `<Example />`.
 */
type RenderableExample = ComponentType<Record<string, never>>;

/**
 * Every example that is safe to render, keyed by its docs page's name — which
 * is the story `title` ComponentDocsPage looks up, so it must match the
 * `docs/<Name>.md` filename.
 *
 * Entries without a story today (NowField, NowFormActions, useGlideList,
 * useGlideSubmit) are simply never looked up; they are listed so they start
 * working the moment one is added.
 */
const RENDERED = {
	Accordion: AccordionExample,
	AlertDialog: AlertDialogExample,
	Avatar: AvatarExample,
	Badge: BadgeExample,
	Button: ButtonExample,
	Card: CardExample,
	Checkbox: CheckboxExample,
	ContextMenu: ContextMenuExample,
	Dialog: DialogExample,
	DropdownMenu: DropdownMenuExample,
	HoverCard: HoverCardExample,
	Input: InputExample,
	NavigationMenu: NavigationMenuExample,
	NowField: NowFieldExample,
	NowForm: NowFormExample,
	NowFormActions: NowFormActionsExample,
	NowList: NowListExample,
	Popover: PopoverExample,
	Progress: ProgressExample,
	RadioGroup: RadioGroupExample,
	ReadOnlyValue: ReadOnlyValueExample,
	ScrollArea: ScrollAreaExample,
	Select: SelectExample,
	Separator: SeparatorExample,
	Slider: SliderExample,
	Switch: SwitchExample,
	Tabs: TabsExample,
	Textarea: TextareaExample,
	Toggle: ToggleExample,
	Tooltip: TooltipExample,
	Typeahead: TypeaheadExample,
	useGlideList: useGlideListExample,
	useGlideSubmit: useGlideSubmitExample,
} satisfies Record<string, RenderableExample>;

/**
 * The examples that fetch from an instance on mount, so they can only render
 * where `/api/now/...` resolves — under `storybook dev`, via the dev-server
 * proxy in instance-proxy.ts. Anywhere else (the deployed static Storybook)
 * they mount straight into their error state, which is worse than useless on a
 * page whose job is to show the component working.
 *
 * The value is what to show instead: a fixture-backed stand-in from
 * static-examples.tsx where one exists, or `null` for "no preview" — those
 * pages render as pure markdown, exactly like a component with no example at
 * all. `useGlideSubmit` is absent because it only calls the instance from its
 * submit handler; it renders fine offline.
 *
 * Keyed off {@link RENDERED}, so a rename over there is a `tsc` error here.
 */
const NEEDS_INSTANCE = {
	NowField: null,
	NowForm: NowFormFixtureExample,
	NowFormActions: null,
	NowList: NowListFixtureExample,
	useGlideList: null,
} satisfies Partial<Record<keyof typeof RENDERED, RenderableExample | null>>;

/**
 * Widened for lookup: ComponentDocsPage keys this by a story `title`, which is
 * a plain string. {@link RENDERED} stays a literal so `satisfies` can check
 * every entry against {@link RenderableExample}.
 */
export const docExamples: Record<string, RenderableExample | undefined> =
	__INSTANCE_AVAILABLE__
		? RENDERED
		: {
				...RENDERED,
				...Object.fromEntries(
					Object.entries(NEEDS_INSTANCE).map(([name, standIn]) => [
						name,
						standIn ?? undefined,
					]),
				),
			};
