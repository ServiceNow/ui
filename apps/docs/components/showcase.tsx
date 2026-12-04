"use client";

/**
 * The live demos of the Showcase page (content/docs/react/showcase.mdx), one
 * per section. Ported from examples/component-showcase-app.
 */
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogTitle,
	AlertDialogTrigger,
	Avatar,
	Badge,
	Button,
	Card,
	CardBody,
	CardFooter,
	CardHeader,
	CardSubtitle,
	CardTitle,
	Checkbox,
	ContextMenu,
	ContextMenuCheckboxItem,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuLabel,
	ContextMenuSeparator,
	ContextMenuTrigger,
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogTitle,
	DialogTrigger,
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
	Field,
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
	Input,
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
	Popover,
	PopoverContent,
	PopoverTrigger,
	Progress,
	RadioGroup,
	RadioGroupItem,
	ScrollArea,
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectSeparator,
	SelectTrigger,
	SelectValue,
	Separator,
	Slider,
	Switch,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
	Textarea,
	Toggle,
	ToggleGroup,
	ToggleGroupItem,
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@servicenow/ui-react";
import {
	BellIcon,
	BookmarkIcon,
	DownloadIcon,
	GearIcon,
	HomeIcon,
	MagnifyingGlassIcon,
	PaperPlaneIcon,
	PersonIcon,
	PlusIcon,
	StarIcon,
	TrashIcon,
} from "@servicenow/ui-react/icons";
import React from "react";
import { PreviewFrame } from "./preview-frame";
import "./showcase.css";

/** A section's preview: the site theme, and room for rows and stacks. */
function Demo({ children }: { children: React.ReactNode }) {
	return (
		<PreviewFrame>
			<div className="sc-demo">{children}</div>
		</PreviewFrame>
	);
}

/* ---------- Buttons ---------- */
export function ButtonsShowcase() {
	return (
		<Demo>
			<div className="sc-row">
				<Button variant="primary">Primary</Button>
				<Button variant="secondary">Secondary</Button>
				<Button variant="tertiary">Tertiary</Button>
				<Button variant="negative">Negative</Button>
				<Button variant="bare">Bare</Button>
				<Button disabled>Disabled</Button>
			</div>
			<div className="sc-row">
				<Button size="sm">Small</Button>
				<Button size="md">Medium</Button>
				<Button size="lg">Large</Button>
			</div>
			<div className="sc-row">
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
			</div>
		</Demo>
	);
}

/* ---------- Badges ---------- */
export function BadgesShowcase() {
	return (
		<Demo>
			<div className="sc-row">
				<Badge>Neutral</Badge>
				<Badge tone="accent">Accent</Badge>
				<Badge tone="positive" dot>
					Active
				</Badge>
				<Badge tone="caution" dot>
					Pending
				</Badge>
				<Badge tone="negative" dot>
					Failed
				</Badge>
				<Badge tone="outline">Outline</Badge>
			</div>
		</Demo>
	);
}

/* ---------- Input ---------- */
export function InputShowcase() {
	const [value, setValue] = React.useState("");
	return (
		<Demo>
			<div
				className="sc-row"
				style={{ alignItems: "flex-start", gap: "var(--ds-space-5)" }}
			>
				<Field label="Title" htmlFor="sd" hint="Visible to others.">
					<Input
						id="sd"
						placeholder="Short, descriptive title"
						value={value}
						onChange={(e) => setValue(e.currentTarget.value)}
					/>
				</Field>
				<Field label="Search" htmlFor="sr">
					<Input
						id="sr"
						placeholder="Search..."
						startIcon={<MagnifyingGlassIcon />}
					/>
				</Field>
				<Field label="Email" htmlFor="ae" error="That email isn't recognised.">
					<Input id="ae" defaultValue="not-a-real-user" invalid />
				</Field>
				<Field label="Disabled" htmlFor="dis">
					<Input id="dis" defaultValue="Read-only" disabled />
				</Field>
			</div>
		</Demo>
	);
}

/* ---------- Textarea ---------- */
export function TextareaShowcase() {
	return (
		<Demo>
			<Field label="Description" htmlFor="desc" hint="Markdown supported.">
				<Textarea id="desc" placeholder="Add details here." />
			</Field>
		</Demo>
	);
}

/* ---------- Checkbox ---------- */
export function CheckboxShowcase() {
	return (
		<Demo>
			<div className="sc-stack">
				<Checkbox label="Subscribe to updates" defaultChecked />
				<Checkbox label="Send weekly digest" />
				<Checkbox label="Indeterminate state" checked="indeterminate" />
				<Checkbox label="Disabled" disabled />
			</div>
		</Demo>
	);
}

/* ---------- Radio group ---------- */
export function RadioGroupShowcase() {
	return (
		<Demo>
			<RadioGroup defaultValue="medium" aria-label="Priority">
				<RadioGroupItem value="low" label="Low" />
				<RadioGroupItem value="medium" label="Medium" />
				<RadioGroupItem value="high" label="High" />
				<RadioGroupItem value="critical" label="Critical" />
			</RadioGroup>
		</Demo>
	);
}

/* ---------- Switch ---------- */
export function SwitchShowcase() {
	return (
		<Demo>
			<div className="sc-stack">
				<Switch label="Notify by email" defaultChecked />
				<Switch label="Notify by SMS" />
				<Switch label="Disabled" disabled />
			</div>
		</Demo>
	);
}

/* ---------- Select ---------- */
export function SelectShowcase() {
	return (
		<Demo>
			<div className="sc-row">
				<Select defaultValue="medium">
					<SelectTrigger aria-label="Priority">
						<SelectValue placeholder="Pick priority" />
					</SelectTrigger>
					<SelectContent>
						<SelectGroup>
							<SelectLabel>Priority</SelectLabel>
							<SelectItem value="critical">1 — Critical</SelectItem>
							<SelectItem value="high">2 — High</SelectItem>
							<SelectItem value="medium">3 — Medium</SelectItem>
							<SelectItem value="low">4 — Low</SelectItem>
							<SelectItem value="planning" disabled>
								5 — Planning
							</SelectItem>
						</SelectGroup>
						<SelectSeparator />
						<SelectGroup>
							<SelectLabel>Other</SelectLabel>
							<SelectItem value="unknown">Unknown</SelectItem>
						</SelectGroup>
					</SelectContent>
				</Select>
			</div>
		</Demo>
	);
}

/* ---------- Slider ---------- */
export function SliderShowcase() {
	const [val, setVal] = React.useState([40]);
	const [range, setRange] = React.useState([20, 70]);
	return (
		<Demo>
			<div className="sc-stack" style={{ maxWidth: 400 }}>
				<span className="sc-label">Single thumb · value {val[0]}</span>
				<Slider value={val} onValueChange={setVal} min={0} max={100} step={1} />
			</div>
			<div className="sc-stack" style={{ maxWidth: 400 }}>
				<span className="sc-label">
					Range · {range[0]} – {range[1]}
				</span>
				<Slider
					value={range}
					onValueChange={setRange}
					min={0}
					max={100}
					step={1}
				/>
			</div>
		</Demo>
	);
}

/* ---------- Toggle ---------- */
export function ToggleShowcase() {
	return (
		<Demo>
			<div className="sc-row">
				<Toggle aria-label="Bookmark">
					<BookmarkIcon /> Bookmark
				</Toggle>
				<Toggle aria-label="Star" defaultPressed>
					<StarIcon /> Starred
				</Toggle>
			</div>
			<div className="sc-row">
				<ToggleGroup type="single" defaultValue="list" aria-label="View">
					<ToggleGroupItem value="list">List</ToggleGroupItem>
					<ToggleGroupItem value="grid">Grid</ToggleGroupItem>
					<ToggleGroupItem value="kanban">Kanban</ToggleGroupItem>
				</ToggleGroup>
				<ToggleGroup
					type="multiple"
					defaultValue={["bold"]}
					aria-label="Formatting"
				>
					<ToggleGroupItem value="bold">B</ToggleGroupItem>
					<ToggleGroupItem value="italic">I</ToggleGroupItem>
					<ToggleGroupItem value="underline">U</ToggleGroupItem>
				</ToggleGroup>
			</div>
		</Demo>
	);
}

/* ---------- Avatar ---------- */
// An inline illustration, so the demo needs no image file or network request.
const AVATAR_IMAGE = `data:image/svg+xml,${encodeURIComponent(
	`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
		<rect width="96" height="96" fill="#5b8def"/>
		<circle cx="48" cy="38" r="18" fill="#f3d2b8"/>
		<path d="M14 96c4-20 18-30 34-30s30 10 34 30z" fill="#1f3a68"/>
		<path d="M30 36c0-14 8-22 18-22s18 8 18 22c-4-6-10-9-18-9s-14 3-18 9z" fill="#3b2a20"/>
	</svg>`,
)}`;

export function AvatarShowcase() {
	return (
		<Demo>
			<div className="sc-row">
				<Avatar size="sm" fallback="JD" />
				<Avatar size="md" fallback="AB" />
				<Avatar size="lg" fallback="CW" />
				<Avatar size="md" src={AVATAR_IMAGE} alt="Vera Grant" fallback="VG" />
				<Avatar size="lg" src={AVATAR_IMAGE} alt="Vera Grant" fallback="VG" />
				<Avatar
					size="md"
					src="/missing-avatar.png"
					alt="User avatar"
					fallback="ER"
				/>
			</div>
		</Demo>
	);
}

/* ---------- Progress ---------- */
export function ProgressShowcase() {
	const [val, setVal] = React.useState(33);
	React.useEffect(() => {
		const id = setInterval(() => setVal((v) => (v >= 100 ? 0 : v + 7)), 800);
		return () => clearInterval(id);
	}, []);
	return (
		<Demo>
			<div className="sc-stack">
				<span className="sc-label">Accent · {val}%</span>
				<Progress value={val} />
			</div>
			<div className="sc-stack">
				<span className="sc-label">Positive · 90%</span>
				<Progress value={90} tone="positive" />
			</div>
			<div className="sc-stack">
				<span className="sc-label">Caution · 55%</span>
				<Progress value={55} tone="caution" />
			</div>
			<div className="sc-stack">
				<span className="sc-label">Negative · 25%</span>
				<Progress value={25} tone="negative" />
			</div>
		</Demo>
	);
}

/* ---------- Card ---------- */
export function CardShowcase() {
	return (
		<Demo>
			<div
				className="sc-row"
				style={{ alignItems: "stretch", gap: "var(--ds-space-4)" }}
			>
				<Card style={{ width: 280 }}>
					<CardHeader>
						<div>
							<CardTitle>ITEM-0023</CardTitle>
							<CardSubtitle>Review pull request</CardSubtitle>
						</div>
						<Badge tone="negative" dot>
							Urgent
						</Badge>
					</CardHeader>
					<CardBody>
						Three reviewers have requested changes. Address feedback before
						merging.
					</CardBody>
					<CardFooter>
						<Button variant="bare" size="sm">
							Snooze
						</Button>
						<Button size="sm">Open</Button>
					</CardFooter>
				</Card>
				<Card raised style={{ width: 280 }}>
					<CardHeader>
						<div>
							<CardTitle>ITEM-0044</CardTitle>
							<CardSubtitle>Renew certificate</CardSubtitle>
						</div>
						<Badge tone="caution" dot>
							Pending
						</Badge>
					</CardHeader>
					<CardBody>Expires in 9 days. Owner currently out of office.</CardBody>
					<CardFooter>
						<Button variant="bare" size="sm">
							Reassign
						</Button>
						<Button size="sm">Open</Button>
					</CardFooter>
				</Card>
			</div>
		</Demo>
	);
}

/* ---------- Separator ---------- */
export function SeparatorShowcase() {
	return (
		<Demo>
			<div>
				<span className="sc-muted">Above separator</span>
				<Separator />
				<span className="sc-muted">Below separator</span>
			</div>
			<div
				className="sc-row"
				style={{ height: 48, alignItems: "center", gap: 0 }}
			>
				<span className="sc-muted">Left</span>
				<Separator orientation="vertical" />
				<span className="sc-muted">Middle</span>
				<Separator orientation="vertical" />
				<span className="sc-muted">Right</span>
			</div>
		</Demo>
	);
}

/* ---------- Tabs ---------- */
export function TabsShowcase() {
	return (
		<Demo>
			<Tabs defaultValue="overview">
				<TabsList>
					<TabsTrigger value="overview">Overview</TabsTrigger>
					<TabsTrigger value="activity">Activity</TabsTrigger>
					<TabsTrigger value="related">Related records</TabsTrigger>
					<TabsTrigger value="logs" disabled>
						Logs
					</TabsTrigger>
				</TabsList>
				<TabsContent value="overview">
					<p className="sc-muted">
						Summary, key dates, and current state at a glance.
					</p>
				</TabsContent>
				<TabsContent value="activity">
					<p className="sc-muted">Worknotes and audit history.</p>
				</TabsContent>
				<TabsContent value="related">
					<p className="sc-muted">Linked records, parent, and child items.</p>
				</TabsContent>
				<TabsContent value="logs">
					<p className="sc-muted">Not available for this item.</p>
				</TabsContent>
			</Tabs>
			<Tabs defaultValue="general" orientation="vertical">
				<TabsList aria-label="Settings sections">
					<TabsTrigger value="general">General</TabsTrigger>
					<TabsTrigger value="notifications">Notifications</TabsTrigger>
					<TabsTrigger value="integrations">Integrations</TabsTrigger>
				</TabsList>
				<TabsContent value="general">
					<p className="sc-muted">General settings content.</p>
				</TabsContent>
				<TabsContent value="notifications">
					<p className="sc-muted">Notification preferences.</p>
				</TabsContent>
				<TabsContent value="integrations">
					<p className="sc-muted">Third-party integrations.</p>
				</TabsContent>
			</Tabs>
		</Demo>
	);
}

/* ---------- Accordion ---------- */
export function AccordionShowcase() {
	return (
		<Demo>
			<Accordion type="single" collapsible defaultValue="item-1">
				<AccordionItem value="item-1">
					<AccordionTrigger>What is this design system?</AccordionTrigger>
					<AccordionContent>
						A prototype that pairs Radix UI primitives with the Now Design
						System theme tokens so components inherit the instance's look
						automatically.
					</AccordionContent>
				</AccordionItem>
				<AccordionItem value="item-2">
					<AccordionTrigger>How is the theme applied?</AccordionTrigger>
					<AccordionContent>
						Components reference --ds-* tokens which read --now-* values
						delivered at runtime by &lt;sdk:now-ux-globals&gt;. Fallbacks keep
						things visible if a token is missing.
					</AccordionContent>
				</AccordionItem>
				<AccordionItem value="item-3">
					<AccordionTrigger>Can I extend the components?</AccordionTrigger>
					<AccordionContent>
						Yes — each component is a thin wrapper over a Radix primitive. Pass
						className or style to override, or fork the wrapper directly.
					</AccordionContent>
				</AccordionItem>
			</Accordion>
		</Demo>
	);
}

/* ---------- Dialog ---------- */
export function DialogShowcase() {
	return (
		<Demo>
			<Dialog>
				<DialogTrigger asChild>
					<Button>Edit item</Button>
				</DialogTrigger>
				<DialogContent>
					<DialogTitle>Edit item</DialogTitle>
					<DialogDescription>
						Update the title and details. Changes are saved when you click Save.
					</DialogDescription>
					<Field label="Title" htmlFor="dlg-sd">
						<Input id="dlg-sd" defaultValue="Review pull request" />
					</Field>
					<Field label="Notes" htmlFor="dlg-notes">
						<Textarea id="dlg-notes" placeholder="What changed and why." />
					</Field>
					<DialogFooter>
						<DialogClose asChild>
							<Button variant="secondary">Cancel</Button>
						</DialogClose>
						<DialogClose asChild>
							<Button>Save changes</Button>
						</DialogClose>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</Demo>
	);
}

/* ---------- Alert dialog ---------- */
export function AlertDialogShowcase() {
	return (
		<Demo>
			<AlertDialog>
				<AlertDialogTrigger asChild>
					<Button variant="negative" startIcon={<TrashIcon />}>
						Delete item
					</Button>
				</AlertDialogTrigger>
				<AlertDialogContent>
					<AlertDialogTitle>Delete this item?</AlertDialogTitle>
					<AlertDialogDescription>
						Deleting ITEM-0023 cannot be undone. Linked notes and attachments
						will also be removed.
					</AlertDialogDescription>
					<AlertDialogFooter>
						<AlertDialogCancel asChild>
							<Button variant="secondary">Cancel</Button>
						</AlertDialogCancel>
						<AlertDialogAction asChild>
							<Button variant="negative">Delete permanently</Button>
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</Demo>
	);
}

/* ---------- Popover ---------- */
export function PopoverShowcase() {
	return (
		<Demo>
			<Popover>
				<PopoverTrigger asChild>
					<Button variant="secondary" startIcon={<BellIcon />}>
						Notifications
					</Button>
				</PopoverTrigger>
				<PopoverContent>
					<div className="sc-stack" style={{ gap: "var(--ds-space-2)" }}>
						<strong>Notification preferences</strong>
						<Switch label="Email on assignment" defaultChecked />
						<Switch label="Daily digest" />
						<Switch label="Mention alerts" defaultChecked />
					</div>
				</PopoverContent>
			</Popover>
		</Demo>
	);
}

/* ---------- Hover card ---------- */
export function HoverCardShowcase() {
	return (
		<Demo>
			<p>
				Assigned to{" "}
				<HoverCard>
					<HoverCardTrigger asChild>
						<a href="#" onClick={(e) => e.preventDefault()}>
							@aida.r
						</a>
					</HoverCardTrigger>
					<HoverCardContent>
						<div className="sc-row" style={{ alignItems: "flex-start" }}>
							<Avatar size="md" fallback="AR" />
							<div className="sc-stack" style={{ gap: 2 }}>
								<strong>Aida Rivera</strong>
								<span className="sc-muted">
									Senior engineer · Active this week
								</span>
								<span className="sc-muted">12 open items</span>
							</div>
						</div>
					</HoverCardContent>
				</HoverCard>
				. Last update 14 minutes ago.
			</p>
		</Demo>
	);
}

/* ---------- Tooltip ---------- */
export function TooltipShowcase() {
	return (
		<Demo>
			<TooltipProvider delayDuration={150}>
				<div className="sc-row">
					<Tooltip>
						<TooltipTrigger asChild>
							<Button variant="bare" iconOnly aria-label="Send">
								<PaperPlaneIcon />
							</Button>
						</TooltipTrigger>
						<TooltipContent>Send</TooltipContent>
					</Tooltip>
					<Tooltip>
						<TooltipTrigger asChild>
							<Button variant="secondary">Hover me</Button>
						</TooltipTrigger>
						<TooltipContent>
							Tooltips inherit page typography and use a darker surface for
							contrast.
						</TooltipContent>
					</Tooltip>
				</div>
			</TooltipProvider>
		</Demo>
	);
}

/* ---------- Dropdown menu ---------- */
export function DropdownMenuShowcase() {
	const [view, setView] = React.useState("list");
	const [showNumber, setShowNumber] = React.useState(true);
	const [showAssignee, setShowAssignee] = React.useState(false);
	return (
		<Demo>
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<Button variant="secondary">Actions</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent align="start">
					<DropdownMenuLabel>Item</DropdownMenuLabel>
					<DropdownMenuItem>Assign to me</DropdownMenuItem>
					<DropdownMenuItem shortcut="⌘E">Edit title</DropdownMenuItem>
					<DropdownMenuItem shortcut="⌘D">Duplicate</DropdownMenuItem>
					<DropdownMenuSub>
						<DropdownMenuSubTrigger>Set priority</DropdownMenuSubTrigger>
						<DropdownMenuSubContent>
							<DropdownMenuItem>1 — Critical</DropdownMenuItem>
							<DropdownMenuItem>2 — High</DropdownMenuItem>
							<DropdownMenuItem>3 — Moderate</DropdownMenuItem>
							<DropdownMenuItem>4 — Low</DropdownMenuItem>
						</DropdownMenuSubContent>
					</DropdownMenuSub>
					<DropdownMenuSeparator />
					<DropdownMenuLabel>Columns</DropdownMenuLabel>
					<DropdownMenuCheckboxItem
						checked={showNumber}
						onCheckedChange={(v) => setShowNumber(v === true)}
					>
						Number
					</DropdownMenuCheckboxItem>
					<DropdownMenuCheckboxItem
						checked={showAssignee}
						onCheckedChange={(v) => setShowAssignee(v === true)}
					>
						Assignee
					</DropdownMenuCheckboxItem>
					<DropdownMenuSeparator />
					<DropdownMenuLabel>View</DropdownMenuLabel>
					<DropdownMenuRadioGroup value={view} onValueChange={setView}>
						<DropdownMenuRadioItem value="list">List</DropdownMenuRadioItem>
						<DropdownMenuRadioItem value="grid">Grid</DropdownMenuRadioItem>
						<DropdownMenuRadioItem value="kanban">Kanban</DropdownMenuRadioItem>
					</DropdownMenuRadioGroup>
					<DropdownMenuSeparator />
					<DropdownMenuItem variant="negative" shortcut="⌫">
						Delete
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
		</Demo>
	);
}

/* ---------- Context menu ---------- */
export function ContextMenuShowcase() {
	const [pinned, setPinned] = React.useState(true);
	return (
		<Demo>
			<ContextMenu>
				<ContextMenuTrigger asChild>
					<div
						style={{
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							height: 120,
							border: "1px dashed var(--ds-border-default)",
							borderRadius: "var(--ds-radius-lg)",
							color: "var(--ds-text-tertiary)",
							background: "var(--ds-bg-subtle)",
							userSelect: "none",
						}}
					>
						Right-click here
					</div>
				</ContextMenuTrigger>
				<ContextMenuContent>
					<ContextMenuLabel>Quick actions</ContextMenuLabel>
					<ContextMenuItem>Open</ContextMenuItem>
					<ContextMenuItem>Copy link</ContextMenuItem>
					<ContextMenuCheckboxItem
						checked={pinned}
						onCheckedChange={(v) => setPinned(v === true)}
					>
						Pin to top
					</ContextMenuCheckboxItem>
					<ContextMenuSeparator />
					<ContextMenuItem variant="negative">Remove</ContextMenuItem>
				</ContextMenuContent>
			</ContextMenu>
		</Demo>
	);
}

/* ---------- Navigation menu ---------- */
export function NavigationShowcase() {
	return (
		<Demo>
			<NavigationMenu>
				<NavigationMenuList>
					<NavigationMenuItem>
						<NavigationMenuLink href="#" onClick={(e) => e.preventDefault()}>
							<HomeIcon /> Home
						</NavigationMenuLink>
					</NavigationMenuItem>
					<NavigationMenuItem>
						<NavigationMenuTrigger>Items</NavigationMenuTrigger>
						<NavigationMenuContent>
							<div className="sc-stack">
								<strong>Items</strong>
								<span className="sc-muted">All · 142</span>
								<span className="sc-muted">Urgent · 4</span>
								<span className="sc-muted">Assigned to me · 18</span>
							</div>
						</NavigationMenuContent>
					</NavigationMenuItem>
					<NavigationMenuItem>
						<NavigationMenuTrigger>People</NavigationMenuTrigger>
						<NavigationMenuContent>
							<div className="sc-stack">
								<strong>People</strong>
								<span className="sc-muted">Directory</span>
								<span className="sc-muted">Teams</span>
								<span className="sc-muted">Groups</span>
							</div>
						</NavigationMenuContent>
					</NavigationMenuItem>
					<NavigationMenuItem>
						<NavigationMenuLink href="#" onClick={(e) => e.preventDefault()}>
							<PersonIcon /> Profile
						</NavigationMenuLink>
					</NavigationMenuItem>
				</NavigationMenuList>
			</NavigationMenu>
		</Demo>
	);
}

/* ---------- Scroll area ---------- */
export function ScrollAreaShowcase() {
	const items = Array.from(
		{ length: 30 },
		(_, i) => `ITEM-${(i + 1).toString().padStart(4, "0")}`,
	);
	return (
		<Demo>
			<ScrollArea
				style={{
					height: 200,
					width: 280,
					border: "1px solid var(--ds-border-subtle)",
					borderRadius: "var(--ds-radius-md)",
					background: "var(--ds-bg-surface)",
				}}
			>
				<div
					className="sc-stack"
					style={{ padding: "var(--ds-space-3)", gap: "var(--ds-space-2)" }}
				>
					{items.map((id) => (
						<div
							key={id}
							style={{
								display: "flex",
								justifyContent: "space-between",
								gap: "var(--ds-space-2)",
							}}
						>
							<code style={{ fontFamily: "var(--ds-font-family-mono)" }}>
								{id}
							</code>
							<Badge tone="outline">Open</Badge>
						</div>
					))}
				</div>
			</ScrollArea>
		</Demo>
	);
}
