# Showcase (/ui/pr-preview/pr-344/docs/react/showcase)

## Accordion [#accordion]

A disclosure list that opens one item or several. See [Accordion](/ui/pr-preview/pr-344/docs/react/components/accordion).

<ComponentPreview playground="Accordion">
```tsx
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@servicenow/ui-react/Accordion";

export default function Example() {
	return (
		<Accordion type="single" collapsible defaultValue="details">
			<AccordionItem value="details">
				<AccordionTrigger>Details</AccordionTrigger>
				<AccordionContent>
					<p>Opened by Abel Tuter on 3 March, assigned to Network.</p>
				</AccordionContent>
			</AccordionItem>

			<AccordionItem value="notes">
				<AccordionTrigger>Work notes</AccordionTrigger>
				<AccordionContent>
					<p>Escalated after the second callback.</p>
				</AccordionContent>
			</AccordionItem>

			<AccordionItem value="related" disabled>
				<AccordionTrigger>Related records (Disabled)</AccordionTrigger>
				<AccordionContent>
					<p>Nothing related.</p>
				</AccordionContent>
			</AccordionItem>
		</Accordion>
	);
}
```
</ComponentPreview>

## AlertDialog [#alert-dialog]

Confirms a destructive or irreversible action. See [AlertDialog](/ui/pr-preview/pr-344/docs/react/components/alert-dialog).

<ComponentPreview playground="AlertDialog">
```tsx
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@servicenow/ui-react/AlertDialog";
import { Button } from "@servicenow/ui-react/Button";
import { TrashIcon } from "@servicenow/ui-react/icons";

export default function Example() {
	return (
		<AlertDialog>
			<AlertDialogTrigger asChild>
				<Button variant="negative" startIcon={<TrashIcon />}>
					Delete incident
				</Button>
			</AlertDialogTrigger>

			<AlertDialogContent>
				<AlertDialogTitle>Delete INC0010023</AlertDialogTitle>
				<AlertDialogDescription>
					INC0010023 and its work notes will be removed. This can't be undone.
				</AlertDialogDescription>
				<AlertDialogFooter>
					<AlertDialogCancel asChild>
						<Button variant="secondary">Keep it</Button>
					</AlertDialogCancel>
					<AlertDialogAction asChild>
						{/* The confirming action repeats the destructive variant. */}
						<Button variant="negative" onClick={() => console.log("deleted")}>
							Delete
						</Button>
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
```
</ComponentPreview>

## AppShell [#app-shell]

An app layout with a side navigation and a top bar. See [AppShell](/ui/pr-preview/pr-344/docs/react/components/app-shell).

<ComponentPreview playground="AppShell">
```tsx
import {
	AppShell,
	AppShellContent,
	AppShellMenuButton,
	AppShellNav,
	AppShellNavItem,
	AppShellSidebar,
	AppShellTitle,
	AppShellTopBar,
} from "@servicenow/ui-react/AppShell";
import { Avatar } from "@servicenow/ui-react/Avatar";
import { Heading } from "@servicenow/ui-react/Heading";
import { CalendarIcon, GearIcon, HomeIcon } from "@servicenow/ui-react/icons";
import { useState } from "react";

const pages = [
	{ id: "home", label: "Home", icon: <HomeIcon /> },
	{ id: "bookings", label: "My bookings", icon: <CalendarIcon /> },
	{ id: "admin", label: "Administration", icon: <GearIcon /> },
];

export default function Example() {
	const [current, setCurrent] = useState("home");
	const currentPage = pages.find((page) => page.id === current);

	return (
		<div style={{ height: 400, border: "1px solid var(--ds-border-subtle)" }}>
			<AppShell>
				<AppShellSidebar>
					<AppShellTitle>Hot desking</AppShellTitle>
					<AppShellNav aria-label="Main">
						{pages.map((page) => (
							<AppShellNavItem
								key={page.id}
								href={`#${page.id}`}
								icon={page.icon}
								active={page.id === current}
								onClick={(event) => {
									event.preventDefault();
									setCurrent(page.id);
								}}
							>
								{page.label}
							</AppShellNavItem>
						))}
					</AppShellNav>
				</AppShellSidebar>
				<AppShellTopBar>
					<AppShellMenuButton />
					<span>Building 4</span>
					<Avatar
						fallback="AT"
						size="sm"
						style={{ marginInlineStart: "auto" }}
					/>
				</AppShellTopBar>
				<AppShellContent>
					<Heading level={1}>{currentPage?.label}</Heading>
					<p>The content of the {currentPage?.label} page.</p>
				</AppShellContent>
			</AppShell>
		</div>
	);
}
```
</ComponentPreview>

## Avatar [#avatar]

An image with a text fallback. See [Avatar](/ui/pr-preview/pr-344/docs/react/components/avatar).

<ComponentPreview playground="Avatar">
```tsx
import { Avatar } from "@servicenow/ui-react/Avatar";
import { PersonIcon } from "@servicenow/ui-react/icons";

// In an app, `src` is usually an attachment URL such as
// /api/now/attachment/<sys_id>/file. An inline image keeps this example
// self-contained.
const PHOTO = `data:image/svg+xml,${encodeURIComponent(
	`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
		<rect width="96" height="96" fill="#5b8def"/>
		<circle cx="48" cy="38" r="18" fill="#f3d2b8"/>
		<path d="M14 96c4-20 18-30 34-30s30 10 34 30z" fill="#1f3a68"/>
		<path d="M30 36c0-14 8-22 18-22s18 8 18 22c-4-6-10-9-18-9s-14 3-18 9z" fill="#3b2a20"/>
	</svg>`,
)}`;

export default function Example() {
	return (
		<div style={{ display: "flex", gap: 8, alignItems: "center" }}>
			{/* No image, initials only. The name is beside it, so no alt text. */}
			<Avatar fallback="BB" size="sm" />

			{/* Image, with initials shown until it loads. */}
			<Avatar src={PHOTO} alt="Abel Tuter" fallback="AT" />

			{/* This image doesn't exist, so the initials stay. */}
			<Avatar src="/missing-avatar.png" alt="Beth Anglin" fallback="BA" />

			{/* Unknown user. */}
			<Avatar fallback={<PersonIcon />} />

			{/* Initials only, large. */}
			<Avatar fallback="CC" size="lg" />
		</div>
	);
}
```
</ComponentPreview>

## Badge [#badge]

Status and label chips. See [Badge](/ui/pr-preview/pr-344/docs/react/components/badge).

<ComponentPreview playground="Badge">
```tsx
import { Badge } from "@servicenow/ui-react/Badge";

export default function Example() {
	return (
		<div
			style={{
				display: "flex",
				flexWrap: "wrap",
				gap: 8,
				alignItems: "center",
			}}
		>
			<Badge>Draft</Badge>
			<Badge tone="accent">New</Badge>
			<Badge tone="positive" dot>
				Resolved
			</Badge>
			<Badge tone="caution" dot>
				Awaiting info
			</Badge>
			<Badge tone="negative" dot>
				Breached
			</Badge>
			<Badge tone="outline">P4</Badge>
		</div>
	);
}
```
</ComponentPreview>

## Button [#button]

Five variants, three sizes, and icons. See [Button](/ui/pr-preview/pr-344/docs/react/components/button) and [Icons](/ui/pr-preview/pr-344/docs/react/components/icons).

<ComponentPreview playground="Button">
```tsx
import { Button } from "@servicenow/ui-react/Button";
import {
	DownloadIcon,
	GearIcon,
	PlusIcon,
	SpinnerIcon,
	TrashIcon,
} from "@servicenow/ui-react/icons";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16 }}>
			{/* Variants. */}
			<div
				style={{
					display: "flex",
					flexWrap: "wrap",
					gap: 8,
					alignItems: "center",
				}}
			>
				<Button>Primary</Button>
				<Button variant="secondary">Secondary</Button>
				<Button variant="tertiary">Tertiary</Button>
				<Button variant="negative">Negative</Button>
				<Button variant="bare">Bare</Button>
				<Button disabled>Disabled</Button>
			</div>

			{/* Sizes. */}
			<div
				style={{
					display: "flex",
					flexWrap: "wrap",
					gap: 8,
					alignItems: "center",
				}}
			>
				<Button size="sm">Small</Button>
				<Button size="md">Medium</Button>
				<Button size="lg">Large</Button>
			</div>

			{/* Icons before or after the label, an icon-only button, and a pending action. */}
			<div
				style={{
					display: "flex",
					flexWrap: "wrap",
					gap: 8,
					alignItems: "center",
				}}
			>
				<Button startIcon={<PlusIcon />}>Create item</Button>
				<Button variant="secondary" endIcon={<DownloadIcon />}>
					Export
				</Button>
				<Button variant="bare" iconOnly aria-label="Settings">
					<GearIcon />
				</Button>
				<Button variant="negative" startIcon={<TrashIcon />}>
					Delete
				</Button>
				<Button startIcon={<SpinnerIcon aria-hidden="true" />} disabled>
					Saving…
				</Button>
			</div>
		</div>
	);
}
```
</ComponentPreview>

## Card [#card]

A surface for grouped content. See [Card](/ui/pr-preview/pr-344/docs/react/components/card).

<ComponentPreview playground="Card">
```tsx
import { Badge } from "@servicenow/ui-react/Badge";
import { Button } from "@servicenow/ui-react/Button";
import {
	Card,
	CardBody,
	CardFooter,
	CardHeader,
	CardSubtitle,
	CardTitle,
} from "@servicenow/ui-react/Card";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 640 }}>
			<Card>
				{/* The header is a row: wrap title and subtitle to put a badge at the end. */}
				<CardHeader>
					<div>
						<CardTitle>INC0010023</CardTitle>
						<CardSubtitle>Opened 3 March by Abel Tuter</CardSubtitle>
					</div>
					<Badge tone="negative" dot>
						P1
					</Badge>
				</CardHeader>
				<CardBody>
					<p>VPN drops every few minutes from the Munich office.</p>
				</CardBody>
				<CardFooter>
					<Badge tone="caution" dot>
						In progress
					</Badge>
					<Button size="sm" variant="secondary">
						Open
					</Button>
				</CardFooter>
			</Card>

			{/* `raised` floats the card above a busy background. */}
			<Card raised>
				<CardBody>
					<p>A card needs no header or footer. The body alone is fine.</p>
				</CardBody>
			</Card>
		</div>
	);
}
```
</ComponentPreview>

## Checkbox [#checkbox]

Checked, unchecked, and indeterminate. See [Checkbox](/ui/pr-preview/pr-344/docs/react/components/checkbox).

<ComponentPreview playground="Checkbox">
```tsx
import { Checkbox } from "@servicenow/ui-react/Checkbox";
import { useState } from "react";

export default function Example() {
	const [notify, setNotify] = useState(true);

	return (
		<div style={{ display: "grid", gap: 8 }}>
			{/* `label` renders the <label> and wires it to the box for you. */}
			<Checkbox
				label="Notify the caller on update"
				checked={notify}
				onCheckedChange={(next) => setNotify(next === true)}
			/>

			<Checkbox label="Include closed records" defaultChecked />

			{/* A parent of a partially-selected set. */}
			<Checkbox label="All assignment groups" checked="indeterminate" />

			<Checkbox label="Locked by policy" disabled />
		</div>
	);
}
```
</ComponentPreview>

## ContextMenu [#context-menu]

Right-click (or long-press) the row below, or use its actions button for the same commands. See [ContextMenu](/ui/pr-preview/pr-344/docs/react/components/context-menu).

<ComponentPreview playground="ContextMenu">
```tsx
import { Button } from "@servicenow/ui-react/Button";
import {
	ContextMenu,
	ContextMenuCheckboxItem,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuLabel,
	ContextMenuSeparator,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
	ContextMenuTrigger,
} from "@servicenow/ui-react/ContextMenu";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "@servicenow/ui-react/DropdownMenu";
import { DotsHorizontalIcon } from "@servicenow/ui-react/icons";
import { useState } from "react";

export default function Example() {
	const [watching, setWatching] = useState(true);
	const onWatchingChange = (checked: boolean | "indeterminate") =>
		setWatching(checked === true);

	return (
		<ContextMenu>
			<ContextMenuTrigger asChild>
				<div
					// Focusable, so a keyboard's context-menu key can open it too.
					// biome-ignore lint/a11y/noNoninteractiveTabindex: ContextMenu.md recommends tabIndex={0} on a non-interactive trigger.
					tabIndex={0}
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 12,
						padding: "12px 12px 12px 24px",
						border: "1px dashed var(--ds-border-default)",
						borderRadius: 12,
					}}
				>
					Right-click this row
					{/* Not everyone finds a context menu, so offer the same actions here. */}
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="bare" iconOnly aria-label="Record actions">
								<DotsHorizontalIcon />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							<DropdownMenuLabel>INC0010023</DropdownMenuLabel>
							<DropdownMenuItem shortcut="⌘O">Open record</DropdownMenuItem>
							<DropdownMenuItem shortcut="⌘C">Copy sys_id</DropdownMenuItem>
							<DropdownMenuSub>
								<DropdownMenuSubTrigger>Assign to</DropdownMenuSubTrigger>
								<DropdownMenuSubContent>
									<DropdownMenuItem>Network</DropdownMenuItem>
									<DropdownMenuItem>Service Desk</DropdownMenuItem>
								</DropdownMenuSubContent>
							</DropdownMenuSub>
							<DropdownMenuSeparator />
							<DropdownMenuCheckboxItem
								checked={watching}
								onCheckedChange={onWatchingChange}
							>
								Watch record
							</DropdownMenuCheckboxItem>
							<DropdownMenuSeparator />
							<DropdownMenuItem variant="negative">Delete</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</ContextMenuTrigger>

			<ContextMenuContent>
				<ContextMenuLabel>INC0010023</ContextMenuLabel>
				<ContextMenuItem shortcut="⌘O">Open record</ContextMenuItem>
				<ContextMenuItem shortcut="⌘C">Copy sys_id</ContextMenuItem>

				<ContextMenuSub>
					<ContextMenuSubTrigger>Assign to</ContextMenuSubTrigger>
					<ContextMenuSubContent>
						<ContextMenuItem>Network</ContextMenuItem>
						<ContextMenuItem>Service Desk</ContextMenuItem>
					</ContextMenuSubContent>
				</ContextMenuSub>

				<ContextMenuSeparator />
				<ContextMenuCheckboxItem
					checked={watching}
					onCheckedChange={onWatchingChange}
				>
					Watch record
				</ContextMenuCheckboxItem>
				<ContextMenuSeparator />
				<ContextMenuItem variant="negative">Delete</ContextMenuItem>
			</ContextMenuContent>
		</ContextMenu>
	);
}
```
</ComponentPreview>

## Dialog [#dialog]

A modal that traps focus. See [Dialog](/ui/pr-preview/pr-344/docs/react/components/dialog).

<ComponentPreview playground="Dialog">
```tsx
import { Button } from "@servicenow/ui-react/Button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogTitle,
	DialogTrigger,
} from "@servicenow/ui-react/Dialog";
import { Field } from "@servicenow/ui-react/Input";
import { Textarea } from "@servicenow/ui-react/Textarea";

export default function Example() {
	return (
		<Dialog>
			<DialogTrigger asChild>
				<Button>Add work note</Button>
			</DialogTrigger>

			<DialogContent>
				<DialogTitle>Add work note</DialogTitle>
				<DialogDescription>
					Visible to fulfillers, not to the caller.
				</DialogDescription>

				<Field label="Note" htmlFor="note">
					<Textarea id="note" rows={3} placeholder="What changed?" />
				</Field>

				<DialogFooter>
					<DialogClose asChild>
						<Button variant="secondary">Cancel</Button>
					</DialogClose>
					<DialogClose asChild>
						<Button>Add</Button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
```
</ComponentPreview>

## DropdownMenu [#dropdown-menu]

A list of commands opened from a button. See [DropdownMenu](/ui/pr-preview/pr-344/docs/react/components/dropdown-menu).

<ComponentPreview playground="DropdownMenu">
```tsx
import { Button } from "@servicenow/ui-react/Button";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "@servicenow/ui-react/DropdownMenu";
import { DotsHorizontalIcon } from "@servicenow/ui-react/icons";
import { useState } from "react";

export default function Example() {
	const [density, setDensity] = useState("comfortable");
	const [showClosed, setShowClosed] = useState(false);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="bare" iconOnly aria-label="Record actions">
					<DotsHorizontalIcon />
				</Button>
			</DropdownMenuTrigger>

			<DropdownMenuContent align="start">
				<DropdownMenuItem shortcut="⌘S">Save</DropdownMenuItem>
				<DropdownMenuItem shortcut="⌘D">Duplicate</DropdownMenuItem>

				{/* A submenu opens on hover, or with the right arrow key. */}
				<DropdownMenuSub>
					<DropdownMenuSubTrigger>Assign to</DropdownMenuSubTrigger>
					<DropdownMenuSubContent>
						<DropdownMenuItem>Network</DropdownMenuItem>
						<DropdownMenuItem>Service Desk</DropdownMenuItem>
					</DropdownMenuSubContent>
				</DropdownMenuSub>

				<DropdownMenuSeparator />
				<DropdownMenuLabel>Row density</DropdownMenuLabel>
				<DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
					<DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
					<DropdownMenuRadioItem value="comfortable">
						Comfortable
					</DropdownMenuRadioItem>
				</DropdownMenuRadioGroup>

				<DropdownMenuSeparator />
				<DropdownMenuCheckboxItem
					checked={showClosed}
					onCheckedChange={(next) => setShowClosed(next === true)}
				>
					Show closed
				</DropdownMenuCheckboxItem>

				<DropdownMenuSeparator />
				<DropdownMenuItem variant="negative">Delete</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
```
</ComponentPreview>

## Heading [#heading]

Page and section titles. See [Heading](/ui/pr-preview/pr-344/docs/react/components/heading).

<ComponentPreview playground="Heading">
```tsx
import { Heading } from "@servicenow/ui-react/Heading";

export default function Example() {
	return (
		<div>
			<Heading level={1}>Client Portfolio</Heading>
			<Heading level={2}>Active clients</Heading>
		</div>
	);
}
```
</ComponentPreview>

## HoverCard [#hover-card]

A rich preview on hover or focus. See [HoverCard](/ui/pr-preview/pr-344/docs/react/components/hover-card).

<ComponentPreview playground="HoverCard">
```tsx
import { Avatar } from "@servicenow/ui-react/Avatar";
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "@servicenow/ui-react/HoverCard";

export default function Example() {
	return (
		<p>
			Assigned to{" "}
			<HoverCard openDelay={200}>
				<HoverCardTrigger asChild>
					<a href="/sys_user.do?sys_id=8f2c">Abel Tuter</a>
				</HoverCardTrigger>

				<HoverCardContent side="top">
					<div style={{ display: "flex", gap: 12, maxWidth: 260 }}>
						<Avatar fallback="AT" />
						<div>
							<strong>Abel Tuter</strong>
							<div>Network — Munich</div>
							<div>abel.tuter@example.com</div>
						</div>
					</div>
				</HoverCardContent>
			</HoverCard>
			.
		</p>
	);
}
```
</ComponentPreview>

## Input [#input]

Labeled fields, icons, and validation. See [Input](/ui/pr-preview/pr-344/docs/react/components/input).

<ComponentPreview playground="Input">
```tsx
import { Field, Input } from "@servicenow/ui-react/Input";
import { MagnifyingGlassIcon } from "@servicenow/ui-react/icons";
import { useState } from "react";

export default function Example() {
	const [email, setEmail] = useState("");
	const invalid = email !== "" && !email.includes("@");

	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 360 }}>
			{/* `Field` owns the label, hint, and error; `Input` owns the control. */}
			<Field
				label="Short description"
				hint="One line, no punctuation."
				htmlFor="short-description"
			>
				<Input id="short-description" placeholder="VPN drops repeatedly" />
			</Field>

			<Field
				label="Caller email"
				htmlFor="caller-email"
				error={invalid ? "Enter a valid email address." : undefined}
			>
				<Input
					id="caller-email"
					type="email"
					value={email}
					invalid={invalid}
					onChange={(event) => setEmail(event.target.value)}
				/>
			</Field>

			<Field label="Search" htmlFor="search">
				<Input
					id="search"
					startIcon={<MagnifyingGlassIcon />}
					placeholder="Search incidents"
				/>
			</Field>

			<Field label="Assigned to" htmlFor="assigned-to-readonly">
				<Input id="assigned-to-readonly" value="Abel Tuter" readOnly />
			</Field>
		</div>
	);
}
```
</ComponentPreview>

## NavigationMenu [#navigation-menu]

Top-level navigation with submenus. See [NavigationMenu](/ui/pr-preview/pr-344/docs/react/components/navigation-menu).

<ComponentPreview playground="NavigationMenu">
```tsx
import {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
	NavigationMenuViewport,
} from "@servicenow/ui-react/NavigationMenu";

export default function Example() {
	return (
		<NavigationMenu>
			<NavigationMenuList>
				<NavigationMenuItem>
					<NavigationMenuTrigger>Incidents</NavigationMenuTrigger>
					<NavigationMenuContent>
						<NavigationMenuLink href="/incident_list.do">
							All incidents
						</NavigationMenuLink>
						<NavigationMenuLink href="/incident_list.do?sysparm_query=active=true">
							Open incidents
						</NavigationMenuLink>
					</NavigationMenuContent>
				</NavigationMenuItem>

				<NavigationMenuItem>
					<NavigationMenuTrigger>Requests</NavigationMenuTrigger>
					<NavigationMenuContent>
						<NavigationMenuLink href="/sc_request_list.do">
							My requests
						</NavigationMenuLink>
					</NavigationMenuContent>
				</NavigationMenuItem>

				{/* A plain link needs no trigger or content. */}
				<NavigationMenuItem>
					<NavigationMenuLink href="/kb_view.do">Knowledge</NavigationMenuLink>
				</NavigationMenuItem>
			</NavigationMenuList>

			{/* Where the open panel renders. Omit it and panels render in place. */}
			<NavigationMenuViewport />
		</NavigationMenu>
	);
}
```
</ComponentPreview>

## NotificationMessage [#notification-message]

Dismissible messages in a stack. See [NotificationMessage](/ui/pr-preview/pr-344/docs/react/components/notification-message).

<ComponentPreview playground="NotificationMessage">
```tsx
import {
	NotificationMessage,
	NotificationStack,
} from "@servicenow/ui-react/NotificationMessage";
import { useState } from "react";

type Note = {
	id: number;
	level: "neutral" | "caution" | "negative";
	text: string;
};

const initial: Note[] = [
	{ id: 1, level: "neutral", text: "Linked tasks were reassigned." },
	{ id: 2, level: "caution", text: "Two attachments were skipped." },
	{
		id: 3,
		level: "negative",
		text: "This claim is locked and may not be saved.",
	},
];

export default function Example() {
	const [notes, setNotes] = useState(initial);
	const close = (id: number) =>
		setNotes((prev) => prev.filter((n) => n.id !== id));

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
			<NotificationStack>
				{notes.map((note) => (
					<NotificationMessage
						key={note.id}
						level={note.level}
						onDismiss={() => close(note.id)}
					>
						{note.text}
					</NotificationMessage>
				))}
			</NotificationStack>
			{notes.length === 0 && (
				<button type="button" onClick={() => setNotes(initial)}>
					Bring them back
				</button>
			)}
		</div>
	);
}
```
</ComponentPreview>

## Popover [#popover]

Anchored content that closes when you click away. See [Popover](/ui/pr-preview/pr-344/docs/react/components/popover).

<ComponentPreview playground="Popover">
```tsx
import { Button } from "@servicenow/ui-react/Button";
import { Field, Input } from "@servicenow/ui-react/Input";
import { MixerHorizontalIcon } from "@servicenow/ui-react/icons";
import {
	Popover,
	PopoverClose,
	PopoverContent,
	PopoverTrigger,
} from "@servicenow/ui-react/Popover";

export default function Example() {
	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button variant="secondary" startIcon={<MixerHorizontalIcon />}>
					Filter
				</Button>
			</PopoverTrigger>

			<PopoverContent align="start">
				<div style={{ display: "grid", gap: 12, minWidth: 240 }}>
					<Field label="Assignment group" htmlFor="filter-group">
						<Input id="filter-group" placeholder="Network" />
					</Field>
					<div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
						<PopoverClose asChild>
							<Button variant="secondary" size="sm">
								Cancel
							</Button>
						</PopoverClose>
						<PopoverClose asChild>
							<Button size="sm">Apply</Button>
						</PopoverClose>
					</div>
				</div>
			</PopoverContent>
		</Popover>
	);
}
```
</ComponentPreview>

## Progress [#progress]

Determinate progress in four tones, and an indeterminate state. See [Progress](/ui/pr-preview/pr-344/docs/react/components/progress).

<ComponentPreview playground="Progress">
```tsx
import { Button } from "@servicenow/ui-react/Button";
import { Progress } from "@servicenow/ui-react/Progress";
import { useEffect, useState } from "react";

export default function Example() {
	// Stands in for a real upload: starts on click and stops at 100%, so
	// nothing on the page updates unless the user asked for it.
	const [uploaded, setUploaded] = useState(0);
	const [started, setStarted] = useState(false);
	const uploading = started && uploaded < 100;
	useEffect(() => {
		if (!uploading) return;
		const id = setInterval(() => setUploaded((v) => Math.min(v + 7, 100)), 800);
		return () => clearInterval(id);
	}, [uploading]);

	function startUpload() {
		setUploaded(0);
		setStarted(true);
	}

	return (
		<div style={{ display: "grid", gap: 16, width: "100%", maxWidth: 480 }}>
			<div>
				{/* The name stays fixed; the changing percentage sits outside it. */}
				<div style={{ display: "flex", justifyContent: "space-between" }}>
					<span id="upload-label">Attachment upload</span>
					<span>{uploaded}%</span>
				</div>
				<Progress value={uploaded} aria-labelledby="upload-label" />
				<Button
					size="sm"
					variant="secondary"
					onClick={startUpload}
					style={{ marginTop: 8 }}
				>
					{uploaded === 100 ? "Upload again" : "Upload attachment"}
				</Button>
			</div>

			<Progress value={100} tone="positive" aria-label="Import complete" />
			<Progress value={88} tone="caution" aria-label="Storage used" />
			<Progress value={97} tone="negative" aria-label="SLA elapsed" />

			{/* `value={null}` is the indeterminate state, total unknown. */}
			<Progress value={null} aria-label="Working" />
		</div>
	);
}
```
</ComponentPreview>

## RadioGroup [#radio-group]

One choice from a set. See [RadioGroup](/ui/pr-preview/pr-344/docs/react/components/radio-group).

<ComponentPreview playground="RadioGroup">
```tsx
import { RadioGroup, RadioGroupItem } from "@servicenow/ui-react/RadioGroup";
import { useState } from "react";

export default function Example() {
	const [impact, setImpact] = useState("2");

	return (
		<div style={{ display: "grid", gap: 24 }}>
			<fieldset style={{ border: 0, padding: 0 }}>
				<legend>Impact</legend>
				<RadioGroup value={impact} onValueChange={setImpact}>
					<RadioGroupItem value="1" label="High — the whole site is affected" />
					<RadioGroupItem value="2" label="Medium — one team is affected" />
					<RadioGroupItem value="3" label="Low — one person is affected" />
				</RadioGroup>
			</fieldset>

			<fieldset style={{ border: 0, padding: 0 }}>
				<legend>Contact preference</legend>
				<RadioGroup defaultValue="email" orientation="horizontal">
					<RadioGroupItem value="email" label="Email" />
					<RadioGroupItem value="phone" label="Phone" />
					<RadioGroupItem value="none" label="Don't contact me" disabled />
				</RadioGroup>
			</fieldset>
		</div>
	);
}
```
</ComponentPreview>

## ReadOnlyValue [#read-only-value]

A value shown in place of a field the user can't edit. See [ReadOnlyValue](/ui/pr-preview/pr-344/docs/react/components/read-only-value).

<ComponentPreview playground="ReadOnlyValue">
```tsx
import { ReadOnlyValue } from "@servicenow/ui-react/ReadOnlyValue";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 360 }}>
			{/* ReadOnlyValue takes no `id`, so a wrapping <label> names the input. */}
			<label style={{ display: "grid", gap: 4 }}>
				Number
				<ReadOnlyValue name="number" value="INC0010023" />
			</label>

			<label style={{ display: "grid", gap: 4 }}>
				Assigned to
				<ReadOnlyValue name="assigned_to" value="Abel Tuter" />
			</label>

			{/* A blank value renders as an em dash rather than an empty box. */}
			<label style={{ display: "grid", gap: 4 }}>
				Resolved by
				<ReadOnlyValue name="resolved_by" value="" />
			</label>
		</div>
	);
}
```
</ComponentPreview>

## ScrollArea [#scroll-area]

A custom scrollbar that matches the theme. See [ScrollArea](/ui/pr-preview/pr-344/docs/react/components/scroll-area).

<ComponentPreview playground="ScrollArea">
```tsx
import { ScrollArea } from "@servicenow/ui-react/ScrollArea";

const notes = Array.from({ length: 24 }, (_, i) => ({
	id: `note-${i}`,
	text: `Work note ${i + 1}: callback attempted.`,
}));

export default function Example() {
	return (
		// A bounded height is required. Without one there is nothing to scroll.
		<ScrollArea
			style={{
				height: 200,
				maxWidth: 360,
				border: "1px solid var(--ds-border-subtle)",
				borderRadius: "var(--ds-radius-md)",
			}}
		>
			<ul style={{ margin: 0, padding: "8px 12px 8px 32px" }}>
				{notes.map((note) => (
					<li key={note.id}>{note.text}</li>
				))}
			</ul>
		</ScrollArea>
	);
}
```
</ComponentPreview>

## Select [#select]

A single-value picker with groups. See [Select](/ui/pr-preview/pr-344/docs/react/components/select).

<ComponentPreview playground="Select">
```tsx
import { Field } from "@servicenow/ui-react/Input";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectSeparator,
	SelectTrigger,
	SelectValue,
} from "@servicenow/ui-react/Select";
import { useState } from "react";

export default function Example() {
	const [state, setState] = useState("2");

	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 280 }}>
			<Field label="State" htmlFor="state">
				<Select value={state} onValueChange={setState}>
					<SelectTrigger id="state">
						<SelectValue placeholder="Choose a state" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="1">New</SelectItem>
						<SelectItem value="2">In progress</SelectItem>
						<SelectItem value="3">On hold</SelectItem>
						<SelectSeparator />
						<SelectItem value="6">Resolved</SelectItem>
						<SelectItem value="7">Closed</SelectItem>
					</SelectContent>
				</Select>
			</Field>

			{/* Groups get a non-selectable heading. */}
			<Field label="Assignment group" htmlFor="assignment-group">
				<Select defaultValue="network">
					<SelectTrigger id="assignment-group">
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectGroup>
							<SelectLabel>Infrastructure</SelectLabel>
							<SelectItem value="network">Network</SelectItem>
							<SelectItem value="database">Database</SelectItem>
						</SelectGroup>
						<SelectGroup>
							<SelectLabel>Support</SelectLabel>
							<SelectItem value="service-desk">Service Desk</SelectItem>
							<SelectItem value="field" disabled>
								Field Services (full)
							</SelectItem>
						</SelectGroup>
					</SelectContent>
				</Select>
			</Field>
		</div>
	);
}
```
</ComponentPreview>

## Separator [#separator]

Horizontal and vertical. See [Separator](/ui/pr-preview/pr-344/docs/react/components/separator).

<ComponentPreview playground="Separator">
```tsx
import { Separator } from "@servicenow/ui-react/Separator";

export default function Example() {
	return (
		<div style={{ maxWidth: 360 }}>
			<h3>Details</h3>
			<p>VPN drops every few minutes from the Munich office.</p>

			{/* Between sections: semantic, so it stays in the accessibility tree. */}
			<Separator />

			<h3>Resolution</h3>
			<p>Replaced the concentrator certificate.</p>

			{/* Inside a row: decorative, so assistive technology skips it. */}
			<div
				style={{
					display: "flex",
					gap: 12,
					alignItems: "center",
					marginTop: 16,
				}}
			>
				<span>Priority 2</span>
				<Separator orientation="vertical" decorative style={{ height: 16 }} />
				<span>Network</span>
				<Separator orientation="vertical" decorative style={{ height: 16 }} />
				<span>Munich</span>
			</div>
		</div>
	);
}
```
</ComponentPreview>

## Slider [#slider]

Single and range values. See [Slider](/ui/pr-preview/pr-344/docs/react/components/slider).

<ComponentPreview playground="Slider">
```tsx
import { Slider } from "@servicenow/ui-react/Slider";
import { useState } from "react";

export default function Example() {
	const [threshold, setThreshold] = useState([80]);
	const [range, setRange] = useState([20, 60]);

	return (
		<div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 480 }}>
			<Slider
				label={`Alert threshold: ${threshold[0]}%`}
				value={threshold}
				onValueChange={setThreshold}
				max={100}
				step={5}
			/>

			{/* Two values in the array renders a range with two thumbs. */}
			<Slider
				label={`Age in days: ${range[0]}–${range[1]}`}
				thumbLabels={["Minimum age", "Maximum age"]}
				value={range}
				onValueChange={setRange}
				max={90}
			/>
		</div>
	);
}
```
</ComponentPreview>

## Switch [#switch]

An on/off setting. See [Switch](/ui/pr-preview/pr-344/docs/react/components/switch).

<ComponentPreview playground="Switch">
```tsx
import { Switch } from "@servicenow/ui-react/Switch";
import { useState } from "react";

export default function Example() {
	const [live, setLive] = useState(true);

	return (
		<div style={{ display: "grid", gap: 8 }}>
			{/* Takes effect immediately — no Save button involved. */}
			<Switch label="Live updates" checked={live} onCheckedChange={setLive} />

			<Switch label="Group by assignment group" defaultChecked={false} />
			<Switch label="Managed by policy" defaultChecked disabled />
		</div>
	);
}
```
</ComponentPreview>

## Tabs [#tabs]

Horizontal and vertical orientation. See [Tabs](/ui/pr-preview/pr-344/docs/react/components/tabs).

<ComponentPreview playground="Tabs">
```tsx
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "@servicenow/ui-react/Tabs";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 24 }}>
			<Tabs defaultValue="details">
				<TabsList>
					<TabsTrigger value="details">Details</TabsTrigger>
					<TabsTrigger value="notes">Work notes</TabsTrigger>
					<TabsTrigger value="related">Related records</TabsTrigger>
					<TabsTrigger value="audit" disabled>
						Audit
					</TabsTrigger>
				</TabsList>

				<TabsContent value="details">
					<p>VPN drops every few minutes from the Munich office.</p>
				</TabsContent>
				<TabsContent value="notes">
					<p>Escalated after the second callback.</p>
				</TabsContent>
				<TabsContent value="related">
					<p>No related records.</p>
				</TabsContent>
				<TabsContent value="audit">
					<p>Audit history is unavailable.</p>
				</TabsContent>
			</Tabs>

			{/* `orientation="vertical"` stacks the triggers beside the panels.
			    Up and Down arrows then move between tabs. */}
			<Tabs defaultValue="general" orientation="vertical">
				<TabsList aria-label="Settings sections">
					<TabsTrigger value="general">General</TabsTrigger>
					<TabsTrigger value="notifications">Notifications</TabsTrigger>
				</TabsList>
				<TabsContent value="general">
					<p>Name, timezone, and language.</p>
				</TabsContent>
				<TabsContent value="notifications">
					<p>Email and push preferences.</p>
				</TabsContent>
			</Tabs>
		</div>
	);
}
```
</ComponentPreview>

## Textarea [#textarea]

Multi-line text. See [Textarea](/ui/pr-preview/pr-344/docs/react/components/textarea).

<ComponentPreview playground="Textarea">
```tsx
import { Field } from "@servicenow/ui-react/Input";
import { Textarea } from "@servicenow/ui-react/Textarea";
import { useState } from "react";

const LIMIT = 400;

export default function Example() {
	const [note, setNote] = useState("");
	const tooLong = note.length > LIMIT;

	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 420 }}>
			<Field
				label="Description"
				hint="What happened, and what you expected."
				htmlFor="description"
			>
				<Textarea id="description" rows={4} />
			</Field>

			<Field
				label="Work note"
				htmlFor="work-note"
				hint={`${note.length}/${LIMIT}`}
				error={tooLong ? `Trim to ${LIMIT} characters or fewer.` : undefined}
			>
				<Textarea
					id="work-note"
					rows={3}
					value={note}
					invalid={tooLong}
					onChange={(event) => setNote(event.target.value)}
				/>
			</Field>
		</div>
	);
}
```
</ComponentPreview>

## Toggle [#toggle]

A single toggle and toggle groups. See [Toggle](/ui/pr-preview/pr-344/docs/react/components/toggle).

<ComponentPreview playground="Toggle">
```tsx
import {
	FontBoldIcon,
	FontItalicIcon,
	ListBulletIcon,
} from "@servicenow/ui-react/icons";
import {
	Toggle,
	ToggleGroup,
	ToggleGroupItem,
} from "@servicenow/ui-react/Toggle";
import { useState } from "react";

export default function Example() {
	const [bold, setBold] = useState(false);
	const [marks, setMarks] = useState<string[]>(["italic"]);
	const [density, setDensity] = useState("comfortable");

	return (
		<div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
			{/* Standalone two-state button. */}
			<Toggle pressed={bold} onPressedChange={setBold} aria-label="Bold">
				<FontBoldIcon />
			</Toggle>

			{/* Multi-select: `value` is an array. */}
			<ToggleGroup type="multiple" value={marks} onValueChange={setMarks}>
				<ToggleGroupItem value="bold" aria-label="Bold">
					<FontBoldIcon />
				</ToggleGroupItem>
				<ToggleGroupItem value="italic" aria-label="Italic">
					<FontItalicIcon />
				</ToggleGroupItem>
				<ToggleGroupItem value="list" aria-label="Bulleted list">
					<ListBulletIcon />
				</ToggleGroupItem>
			</ToggleGroup>

			{/* Single-select: `value` is a string, like a radio group. */}
			<ToggleGroup type="single" value={density} onValueChange={setDensity}>
				<ToggleGroupItem value="compact">Compact</ToggleGroupItem>
				<ToggleGroupItem value="comfortable">Comfortable</ToggleGroupItem>
			</ToggleGroup>
		</div>
	);
}
```
</ComponentPreview>

## Tooltip [#tooltip]

Short text that describes a control. See [Tooltip](/ui/pr-preview/pr-344/docs/react/components/tooltip).

<ComponentPreview playground="Tooltip">
```tsx
import { Button } from "@servicenow/ui-react/Button";
import { InfoCircledIcon } from "@servicenow/ui-react/icons";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@servicenow/ui-react/Tooltip";

export default function Example() {
	return (
		// One provider per app (or per region) sets the shared open/close timing.
		<TooltipProvider delayDuration={300}>
			<div
				style={{
					display: "flex",
					flexWrap: "wrap",
					gap: 12,
					alignItems: "center",
				}}
			>
				<Tooltip>
					<TooltipTrigger asChild>
						<Button variant="bare" iconOnly aria-label="About priority">
							<InfoCircledIcon />
						</Button>
					</TooltipTrigger>
					<TooltipContent>Priority is impact × urgency.</TooltipContent>
				</Tooltip>

				<Tooltip>
					<TooltipTrigger asChild>
						<Button variant="secondary">Reassign</Button>
					</TooltipTrigger>
					<TooltipContent side="bottom" hideArrow>
						Moves the incident to another group.
					</TooltipContent>
				</Tooltip>
			</div>
		</TooltipProvider>
	);
}
```
</ComponentPreview>

## Typeahead [#typeahead]

A combobox whose options you load as the user types. See [Typeahead](/ui/pr-preview/pr-344/docs/react/components/typeahead).

<ComponentPreview playground="Typeahead">
```tsx
import { Field } from "@servicenow/ui-react/Input";
import {
	Typeahead,
	type TypeaheadOption,
} from "@servicenow/ui-react/Typeahead";
import { useCallback, useEffect, useRef, useState } from "react";

type User = TypeaheadOption & { department: string };

/** Stand-in for a real fetch. */
async function searchUsers(query: string): Promise<User[]> {
	const all: User[] = [
		{ value: "8f2c", label: "Abel Tuter", department: "Network" },
		{ value: "9a1d", label: "Beth Anglin", department: "Service Desk" },
		{ value: "b3e7", label: "Charlie Whitherspoon", department: "Field" },
	];
	const q = query.trim().toLowerCase();
	return q === "" ? [] : all.filter((u) => u.label.toLowerCase().includes(q));
}

export default function Example() {
	const [selected, setSelected] = useState<User | null>(null);
	const [options, setOptions] = useState<User[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Typeahead fires `onSearch` on every keystroke — debouncing is the
	// caller's job, as is discarding a stale response.
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const request = useRef(0);

	const onSearch = useCallback((query: string) => {
		clearTimeout(timer.current);
		timer.current = setTimeout(async () => {
			const id = ++request.current;
			setLoading(true);
			setError(null);
			try {
				const results = await searchUsers(query);
				if (id === request.current) setOptions(results);
			} catch (e) {
				if (id === request.current) setError((e as Error).message);
			} finally {
				if (id === request.current) setLoading(false);
			}
		}, 250);
	}, []);

	useEffect(() => () => clearTimeout(timer.current), []);

	return (
		<Field label="Assigned to" htmlFor="assigned-to">
			<Typeahead<User>
				id="assigned-to"
				name="assigned_to"
				valueLabel={selected?.label ?? ""}
				selectedValue={selected?.value}
				options={options}
				loading={loading}
				error={error}
				onSearch={onSearch}
				onSelect={setSelected}
				onClear={() => setSelected(null)}
				renderOption={(user) => (
					<span>
						{user.label} <small>— {user.department}</small>
					</span>
				)}
			/>
		</Field>
	);
}
```
</ComponentPreview>