/**
 * Every base component exported by `@servicenow/ui-react`, one section each.
 *
 * Each section renders the component's example from `packages/react/examples`
 * — the same files the docs site's Showcase page and component pages embed —
 * so the app, the docs, and Storybook all show one source. Edit an example
 * there, not here. The section ids and descriptions match the docs Showcase
 * page (`apps/docs/content/docs/react/showcase.mdx`).
 */
import type { ComponentType } from "react";
import React from "react";
import AccordionExample from "../../../../../packages/react/examples/Accordion.example";
import AlertDialogExample from "../../../../../packages/react/examples/AlertDialog.example";
import AvatarExample from "../../../../../packages/react/examples/Avatar.example";
import BadgeExample from "../../../../../packages/react/examples/Badge.example";
import ButtonExample from "../../../../../packages/react/examples/Button.example";
import CardExample from "../../../../../packages/react/examples/Card.example";
import CheckboxExample from "../../../../../packages/react/examples/Checkbox.example";
import ContextMenuExample from "../../../../../packages/react/examples/ContextMenu.example";
import DateStepperExample from "../../../../../packages/react/examples/DateStepper.example";
import DialogExample from "../../../../../packages/react/examples/Dialog.example";
import DropdownMenuExample from "../../../../../packages/react/examples/DropdownMenu.example";
import HeadingExample from "../../../../../packages/react/examples/Heading.example";
import HoverCardExample from "../../../../../packages/react/examples/HoverCard.example";
import InputExample from "../../../../../packages/react/examples/Input.example";
import NavigationMenuExample from "../../../../../packages/react/examples/NavigationMenu.example";
import NotificationMessageExample from "../../../../../packages/react/examples/NotificationMessage.example";
import PopoverExample from "../../../../../packages/react/examples/Popover.example";
import ProgressExample from "../../../../../packages/react/examples/Progress.example";
import RadioGroupExample from "../../../../../packages/react/examples/RadioGroup.example";
import ReadOnlyValueExample from "../../../../../packages/react/examples/ReadOnlyValue.example";
import ScrollAreaExample from "../../../../../packages/react/examples/ScrollArea.example";
import SelectExample from "../../../../../packages/react/examples/Select.example";
import SeparatorExample from "../../../../../packages/react/examples/Separator.example";
import SliderExample from "../../../../../packages/react/examples/Slider.example";
import SwitchExample from "../../../../../packages/react/examples/Switch.example";
import TabsExample from "../../../../../packages/react/examples/Tabs.example";
import TextareaExample from "../../../../../packages/react/examples/Textarea.example";
import ToggleExample from "../../../../../packages/react/examples/Toggle.example";
import TooltipExample from "../../../../../packages/react/examples/Tooltip.example";
import TypeaheadExample from "../../../../../packages/react/examples/Typeahead.example";
import { useMeasuredHeightVar } from "./use-measured-height-var";

interface ShowcaseSection {
	id: string;
	title: string;
	description: string;
	Example: ComponentType;
}

const SECTIONS: ShowcaseSection[] = [
	{
		id: "accordion",
		title: "Accordion",
		description: "A disclosure list that opens one item or several.",
		Example: AccordionExample,
	},
	{
		id: "alert-dialog",
		title: "AlertDialog",
		description: "Confirms a destructive or irreversible action.",
		Example: AlertDialogExample,
	},
	{
		id: "avatar",
		title: "Avatar",
		description: "An image with a text fallback.",
		Example: AvatarExample,
	},
	{
		id: "badge",
		title: "Badge",
		description: "Status and label chips.",
		Example: BadgeExample,
	},
	{
		id: "button",
		title: "Button",
		description: "Five variants, three sizes, and icons.",
		Example: ButtonExample,
	},
	{
		id: "card",
		title: "Card",
		description: "A surface for grouped content.",
		Example: CardExample,
	},
	{
		id: "checkbox",
		title: "Checkbox",
		description: "Checked, unchecked, and indeterminate.",
		Example: CheckboxExample,
	},
	{
		id: "context-menu",
		title: "ContextMenu",
		description:
			"Right-click (or long-press) the row below, or use its actions button for the same commands.",
		Example: ContextMenuExample,
	},
	{
		id: "date-stepper",
		title: "DateStepper",
		description: "Previous and next day around a date, plus Today.",
		Example: DateStepperExample,
	},
	{
		id: "dialog",
		title: "Dialog",
		description: "A modal that traps focus.",
		Example: DialogExample,
	},
	{
		id: "dropdown-menu",
		title: "DropdownMenu",
		description: "A list of commands opened from a button.",
		Example: DropdownMenuExample,
	},
	{
		id: "heading",
		title: "Heading",
		description: "Page and section titles.",
		Example: HeadingExample,
	},
	{
		id: "hover-card",
		title: "HoverCard",
		description: "A rich preview on hover or focus.",
		Example: HoverCardExample,
	},
	{
		id: "input",
		title: "Input",
		description: "Labeled fields, icons, and validation.",
		Example: InputExample,
	},
	{
		id: "navigation-menu",
		title: "NavigationMenu",
		description: "Top-level navigation with submenus.",
		Example: NavigationMenuExample,
	},
	{
		id: "notification-message",
		title: "NotificationMessage",
		description: "Dismissible messages in a stack.",
		Example: NotificationMessageExample,
	},
	{
		id: "popover",
		title: "Popover",
		description: "Anchored content that closes when you click away.",
		Example: PopoverExample,
	},
	{
		id: "progress",
		title: "Progress",
		description:
			"Determinate progress in four tones, and an indeterminate state.",
		Example: ProgressExample,
	},
	{
		id: "radio-group",
		title: "RadioGroup",
		description: "One choice from a set.",
		Example: RadioGroupExample,
	},
	{
		id: "read-only-value",
		title: "ReadOnlyValue",
		description: "A value shown in place of a field the user can't edit.",
		Example: ReadOnlyValueExample,
	},
	{
		id: "scroll-area",
		title: "ScrollArea",
		description: "A custom scrollbar that matches the theme.",
		Example: ScrollAreaExample,
	},
	{
		id: "select",
		title: "Select",
		description: "A single-value picker with groups.",
		Example: SelectExample,
	},
	{
		id: "separator",
		title: "Separator",
		description: "Horizontal and vertical.",
		Example: SeparatorExample,
	},
	{
		id: "slider",
		title: "Slider",
		description: "Single and range values.",
		Example: SliderExample,
	},
	{
		id: "switch",
		title: "Switch",
		description: "An on/off setting.",
		Example: SwitchExample,
	},
	{
		id: "tabs",
		title: "Tabs",
		description: "Horizontal and vertical orientation.",
		Example: TabsExample,
	},
	{
		id: "textarea",
		title: "Textarea",
		description: "Multi-line text.",
		Example: TextareaExample,
	},
	{
		id: "toggle",
		title: "Toggle",
		description: "A single toggle and toggle groups.",
		Example: ToggleExample,
	},
	{
		id: "tooltip",
		title: "Tooltip",
		description: "Short text that describes a control.",
		Example: TooltipExample,
	},
	{
		id: "typeahead",
		title: "Typeahead",
		description: "A combobox whose options you load as the user types.",
		Example: TypeaheadExample,
	},
];

export function Showcase() {
	const navRef = React.useRef<HTMLElement>(null);
	useMeasuredHeightVar(navRef, "--showcase-nav-height");

	return (
		<main className="showcase">
			<header className="showcase__header">
				<p className="showcase__eyebrow">@servicenow/ui-react</p>
				<h1 className="showcase__title">Component showcase</h1>
				<p className="showcase__subtitle">
					Every base component exported by <code>@servicenow/ui-react</code>,
					styled with the <code>--ds-*</code> design tokens delivered by your
					instance theme.
				</p>
			</header>

			<nav
				ref={navRef}
				className="showcase__nav"
				aria-label="Jump to component"
			>
				{SECTIONS.map((s) => (
					<a key={s.id} href={`#${s.id}`}>
						{s.title}
					</a>
				))}
			</nav>

			{SECTIONS.map(({ id, title, description, Example }) => (
				<section key={id} id={id} className="section">
					<header className="section__header">
						<div>
							<h2 className="section__title">{title}</h2>
							<p className="section__description">{description}</p>
						</div>
					</header>
					<div className="section__body">
						<Example />
					</div>
				</section>
			))}
		</main>
	);
}
