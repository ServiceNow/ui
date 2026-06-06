import React from 'react'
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
} from '@radix-ui/react-icons'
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
    RadioItem,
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
} from '@servicenow/now-schema-ui-react'
import { useMeasuredHeightVar } from './use-measured-height-var'

interface SectionProps {
    id: string
    title: string
    description?: string
    children: React.ReactNode
}

function Section({ id, title, description, children }: SectionProps) {
    return (
        <section id={id} className="section">
            <header className="section__header">
                <div>
                    <h2 className="section__title">{title}</h2>
                    {description ? <p className="section__description">{description}</p> : null}
                </div>
            </header>
            <div className="section__body">{children}</div>
        </section>
    )
}

const SECTIONS: { id: string; label: string }[] = [
    { id: 'buttons', label: 'Buttons' },
    { id: 'badges', label: 'Badges' },
    { id: 'inputs', label: 'Inputs' },
    { id: 'selection', label: 'Selection' },
    { id: 'select', label: 'Select' },
    { id: 'slider', label: 'Slider' },
    { id: 'toggle', label: 'Toggle' },
    { id: 'avatar', label: 'Avatar' },
    { id: 'progress', label: 'Progress' },
    { id: 'card', label: 'Card' },
    { id: 'separator', label: 'Separator' },
    { id: 'tabs', label: 'Tabs' },
    { id: 'accordion', label: 'Accordion' },
    { id: 'dialog', label: 'Dialog' },
    { id: 'alert-dialog', label: 'Alert dialog' },
    { id: 'popover', label: 'Popover' },
    { id: 'hover-card', label: 'Hover card' },
    { id: 'tooltip', label: 'Tooltip' },
    { id: 'dropdown', label: 'Dropdown' },
    { id: 'context-menu', label: 'Context menu' },
    { id: 'navigation', label: 'Navigation' },
    { id: 'scroll-area', label: 'Scroll area' },
]

export function Showcase() {
    const navRef = React.useRef<HTMLElement>(null)
    useMeasuredHeightVar(navRef, '--showcase-nav-height')

    return (
        <TooltipProvider delayDuration={150}>
            <main className="showcase">
                <header className="showcase__header">
                    <p className="showcase__eyebrow">@servicenow/now-schema-ui-react</p>
                    <h1 className="showcase__title">Component showcase</h1>
                    <p className="showcase__subtitle">
                        Every primitive exported by <code>@servicenow/now-schema-ui-react</code>,
                        styled with the <code>--ds-*</code> design tokens delivered by your
                        instance theme. Import the components from the package and the static
                        stylesheet at <code>@servicenow/now-schema-ui-react/style.css</code>.
                    </p>
                </header>

                <nav ref={navRef} className="showcase__nav" aria-label="Jump to component">
                    {SECTIONS.map((s) => (
                        <a key={s.id} href={`#${s.id}`}>
                            {s.label}
                        </a>
                    ))}
                </nav>

                <ButtonsSection />
                <BadgesSection />
                <InputsSection />
                <SelectionSection />
                <SelectSection />
                <SliderSection />
                <ToggleSection />
                <AvatarSection />
                <ProgressSection />
                <CardSection />
                <SeparatorSection />
                <TabsSection />
                <AccordionSection />
                <DialogSection />
                <AlertDialogSection />
                <PopoverSection />
                <HoverCardSection />
                <TooltipSection />
                <DropdownMenuSection />
                <ContextMenuSection />
                <NavigationSection />
                <ScrollAreaSection />
            </main>
        </TooltipProvider>
    )
}

/* ---------- Buttons ---------- */
function ButtonsSection() {
    return (
        <Section id="buttons" title="Buttons" description="Five variants, three sizes, icon support.">
            <div className="sc-row">
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="tertiary">Tertiary</Button>
                <Button variant="danger">Danger</Button>
                <Button variant="ghost">Ghost</Button>
                <Button disabled>Disabled</Button>
            </div>
            <div className="sc-row">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
            </div>
            <div className="sc-row">
                <Button leadingIcon={<PlusIcon />}>Create item</Button>
                <Button variant="secondary" trailingIcon={<DownloadIcon />}>
                    Export
                </Button>
                <Button variant="ghost" iconOnly aria-label="Settings">
                    <GearIcon />
                </Button>
                <Button variant="danger" leadingIcon={<TrashIcon />}>
                    Delete
                </Button>
            </div>
        </Section>
    )
}

/* ---------- Badges ---------- */
function BadgesSection() {
    return (
        <Section id="badges" title="Badges" description="Status and label chips.">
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
        </Section>
    )
}

/* ---------- Inputs ---------- */
function InputsSection() {
    const [value, setValue] = React.useState('')
    return (
        <Section
            id="inputs"
            title="Text inputs"
            description="Labelled fields, affixes, validation, textarea."
        >
            <div
                className="sc-row"
                style={{ alignItems: 'flex-start', gap: 'var(--ds-space-5)', flexWrap: 'wrap' }}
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
                    <Input id="sr" placeholder="Search..." leadingAffix={<MagnifyingGlassIcon />} />
                </Field>
                <Field label="Email" htmlFor="ae" error="That email isn't recognised.">
                    <Input id="ae" defaultValue="not-a-real-user" invalid />
                </Field>
                <Field label="Disabled" htmlFor="dis">
                    <Input id="dis" defaultValue="Read-only" disabled />
                </Field>
            </div>
            <Field label="Description" htmlFor="desc" hint="Markdown supported.">
                <Textarea id="desc" placeholder="Add details here." />
            </Field>
        </Section>
    )
}

/* ---------- Selection (checkbox, radio, switch) ---------- */
function SelectionSection() {
    return (
        <Section
            id="selection"
            title="Checkbox · Radio · Switch"
            description="Boolean and single-choice controls."
        >
            <div className="sc-row" style={{ gap: 'var(--ds-space-6)' }}>
                <div className="sc-stack">
                    <span className="sc-label">Checkbox</span>
                    <Checkbox label="Subscribe to updates" defaultChecked />
                    <Checkbox label="Send weekly digest" />
                    <Checkbox label="Indeterminate state" checked="indeterminate" />
                    <Checkbox label="Disabled" disabled />
                </div>
                <div className="sc-stack">
                    <span className="sc-label">Radio</span>
                    <RadioGroup defaultValue="medium">
                        <RadioItem value="low" label="Low" />
                        <RadioItem value="medium" label="Medium" />
                        <RadioItem value="high" label="High" />
                        <RadioItem value="critical" label="Critical" />
                    </RadioGroup>
                </div>
                <div className="sc-stack">
                    <span className="sc-label">Switch</span>
                    <Switch label="Notify by email" defaultChecked />
                    <Switch label="Notify by SMS" />
                    <Switch label="Disabled" disabled />
                </div>
            </div>
        </Section>
    )
}

/* ---------- Select ---------- */
function SelectSection() {
    return (
        <Section id="select" title="Select" description="Single-value picker with grouping.">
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
        </Section>
    )
}

/* ---------- Slider ---------- */
function SliderSection() {
    const [val, setVal] = React.useState([40])
    const [range, setRange] = React.useState([20, 70])
    return (
        <Section id="slider" title="Slider" description="Single and range values.">
            <div className="sc-stack" style={{ maxWidth: 400 }}>
                <span className="sc-label">Single thumb · value {val[0]}</span>
                <Slider value={val} onValueChange={setVal} min={0} max={100} step={1} />
            </div>
            <div className="sc-stack" style={{ maxWidth: 400 }}>
                <span className="sc-label">
                    Range · {range[0]} – {range[1]}
                </span>
                <Slider value={range} onValueChange={setRange} min={0} max={100} step={1} />
            </div>
        </Section>
    )
}

/* ---------- Toggle ---------- */
function ToggleSection() {
    return (
        <Section
            id="toggle"
            title="Toggle · Toggle group"
            description="Single toggle and exclusive group."
        >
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
                <ToggleGroup type="multiple" defaultValue={['bold']} aria-label="Formatting">
                    <ToggleGroupItem value="bold">B</ToggleGroupItem>
                    <ToggleGroupItem value="italic">I</ToggleGroupItem>
                    <ToggleGroupItem value="underline">U</ToggleGroupItem>
                </ToggleGroup>
            </div>
        </Section>
    )
}

/* ---------- Avatar ---------- */
function AvatarSection() {
    return (
        <Section id="avatar" title="Avatar" description="Image with text fallback.">
            <div className="sc-row">
                <Avatar size="sm" fallback="JD" />
                <Avatar size="md" fallback="AB" />
                <Avatar size="lg" fallback="CW" />
                <Avatar
                    size="md"
                    src="https://i.pravatar.cc/96?img=12"
                    alt="Avatar"
                    fallback="VG"
                />
                <Avatar size="md" src="https://broken.example/img.png" fallback="ER" />
            </div>
        </Section>
    )
}

/* ---------- Progress ---------- */
function ProgressSection() {
    const [val, setVal] = React.useState(33)
    React.useEffect(() => {
        const id = setInterval(() => setVal((v) => (v >= 100 ? 0 : v + 7)), 800)
        return () => clearInterval(id)
    }, [])
    return (
        <Section id="progress" title="Progress" description="Determinate progress in four tones.">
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
        </Section>
    )
}

/* ---------- Card ---------- */
function CardSection() {
    return (
        <Section id="card" title="Card" description="Surface for grouped content.">
            <div className="sc-row" style={{ alignItems: 'stretch', gap: 'var(--ds-space-4)' }}>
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
                        Three reviewers have requested changes. Address feedback before merging.
                    </CardBody>
                    <CardFooter>
                        <Button variant="ghost" size="sm">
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
                        <Button variant="ghost" size="sm">
                            Reassign
                        </Button>
                        <Button size="sm">Open</Button>
                    </CardFooter>
                </Card>
            </div>
        </Section>
    )
}

/* ---------- Separator ---------- */
function SeparatorSection() {
    return (
        <Section id="separator" title="Separator" description="Horizontal and vertical.">
            <div>
                <span className="sc-muted">Above separator</span>
                <Separator />
                <span className="sc-muted">Below separator</span>
            </div>
            <div
                className="sc-row"
                style={{ height: 48, alignItems: 'center', gap: 0 }}
            >
                <span className="sc-muted">Left</span>
                <Separator orientation="vertical" />
                <span className="sc-muted">Middle</span>
                <Separator orientation="vertical" />
                <span className="sc-muted">Right</span>
            </div>
        </Section>
    )
}

/* ---------- Tabs ---------- */
function TabsSection() {
    return (
        <Section id="tabs" title="Tabs" description="Horizontal and vertical orientation.">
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
                    <p className="sc-muted">Summary, key dates, and current state at a glance.</p>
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
        </Section>
    )
}

/* ---------- Accordion ---------- */
function AccordionSection() {
    return (
        <Section
            id="accordion"
            title="Accordion"
            description="Single or multi-expand disclosure list."
        >
            <Accordion type="single" collapsible defaultValue="item-1">
                <AccordionItem value="item-1">
                    <AccordionTrigger>What is this design system?</AccordionTrigger>
                    <AccordionContent>
                        A prototype that pairs Radix UI primitives with the Now Design System
                        theme tokens so components inherit the instance's look automatically.
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2">
                    <AccordionTrigger>How is the theme applied?</AccordionTrigger>
                    <AccordionContent>
                        Components reference --ds-* tokens which read --now-* values delivered
                        at runtime by &lt;sdk:now-ux-globals&gt;. Fallbacks keep things visible
                        if a token is missing.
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
        </Section>
    )
}

/* ---------- Dialog ---------- */
function DialogSection() {
    return (
        <Section id="dialog" title="Dialog" description="Modal with focus trap.">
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
        </Section>
    )
}

/* ---------- Alert dialog ---------- */
function AlertDialogSection() {
    return (
        <Section
            id="alert-dialog"
            title="Alert dialog"
            description="Confirms a destructive or irreversible action."
        >
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="danger" leadingIcon={<TrashIcon />}>
                        Delete item
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogTitle>Delete this item?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Deleting ITEM-0023 cannot be undone. Linked notes and attachments will
                        also be removed.
                    </AlertDialogDescription>
                    <AlertDialogFooter>
                        <AlertDialogCancel asChild>
                            <Button variant="secondary">Cancel</Button>
                        </AlertDialogCancel>
                        <AlertDialogAction asChild>
                            <Button variant="danger">Delete permanently</Button>
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </Section>
    )
}

/* ---------- Popover ---------- */
function PopoverSection() {
    return (
        <Section id="popover" title="Popover" description="Anchored, dismissible content.">
            <Popover>
                <PopoverTrigger asChild>
                    <Button variant="secondary" leadingIcon={<BellIcon />}>
                        Notifications
                    </Button>
                </PopoverTrigger>
                <PopoverContent>
                    <div className="sc-stack" style={{ gap: 'var(--ds-space-2)' }}>
                        <strong>Notification preferences</strong>
                        <Switch label="Email on assignment" defaultChecked />
                        <Switch label="Daily digest" />
                        <Switch label="Mention alerts" defaultChecked />
                    </div>
                </PopoverContent>
            </Popover>
        </Section>
    )
}

/* ---------- Hover card ---------- */
function HoverCardSection() {
    return (
        <Section id="hover-card" title="Hover card" description="Rich preview on hover/focus.">
            <p>
                Assigned to{' '}
                <HoverCard>
                    <HoverCardTrigger asChild>
                        <a href="#" onClick={(e) => e.preventDefault()}>
                            @aida.r
                        </a>
                    </HoverCardTrigger>
                    <HoverCardContent>
                        <div className="sc-row" style={{ alignItems: 'flex-start' }}>
                            <Avatar size="md" fallback="AR" />
                            <div className="sc-stack" style={{ gap: 2 }}>
                                <strong>Aida Rivera</strong>
                                <span className="sc-muted">Senior engineer · Active this week</span>
                                <span className="sc-muted">12 open items</span>
                            </div>
                        </div>
                    </HoverCardContent>
                </HoverCard>
                . Last update 14 minutes ago.
            </p>
        </Section>
    )
}

/* ---------- Tooltip ---------- */
function TooltipSection() {
    return (
        <Section id="tooltip" title="Tooltip" description="Short text describing a control.">
            <div className="sc-row">
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" iconOnly aria-label="Send">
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
                        Tooltips inherit page typography and use a darker surface for contrast.
                    </TooltipContent>
                </Tooltip>
            </div>
        </Section>
    )
}

/* ---------- Dropdown menu ---------- */
function DropdownMenuSection() {
    const [view, setView] = React.useState('list')
    const [showNumber, setShowNumber] = React.useState(true)
    const [showAssignee, setShowAssignee] = React.useState(false)
    return (
        <Section id="dropdown" title="Dropdown menu" description="Triggered command list.">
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
                    <DropdownMenuItem variant="danger" shortcut="⌫">
                        Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </Section>
    )
}

/* ---------- Context menu ---------- */
function ContextMenuSection() {
    const [pinned, setPinned] = React.useState(true)
    return (
        <Section
            id="context-menu"
            title="Context menu"
            description="Right-click (or long-press) the area below."
        >
            <ContextMenu>
                <ContextMenuTrigger asChild>
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: 120,
                            border: '1px dashed var(--ds-border-default)',
                            borderRadius: 'var(--ds-radius-lg)',
                            color: 'var(--ds-text-tertiary)',
                            background: 'var(--ds-bg-subtle)',
                            userSelect: 'none',
                        }}
                    >
                        Right-click here
                    </div>
                </ContextMenuTrigger>
                <ContextMenuContent>
                    <ContextMenuLabel>Quick actions</ContextMenuLabel>
                    <ContextMenuItem>Open</ContextMenuItem>
                    <ContextMenuItem>Copy link</ContextMenuItem>
                    <ContextMenuCheckboxItem checked={pinned} onCheckedChange={(v) => setPinned(v === true)}>
                        Pin to top
                    </ContextMenuCheckboxItem>
                    <ContextMenuSeparator />
                    <ContextMenuItem variant="danger">Remove</ContextMenuItem>
                </ContextMenuContent>
            </ContextMenu>
        </Section>
    )
}

/* ---------- Navigation menu ---------- */
function NavigationSection() {
    return (
        <Section
            id="navigation"
            title="Navigation menu"
            description="Top-level navigation with rich submenus."
        >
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
        </Section>
    )
}

/* ---------- Scroll area ---------- */
function ScrollAreaSection() {
    const items = Array.from({ length: 30 }, (_, i) => `ITEM-${(i + 1).toString().padStart(4, '0')}`)
    return (
        <Section
            id="scroll-area"
            title="Scroll area"
            description="Custom scrollbar that matches the theme."
        >
            <ScrollArea
                style={{
                    height: 200,
                    width: 280,
                    border: '1px solid var(--ds-border-subtle)',
                    borderRadius: 'var(--ds-radius-md)',
                    background: 'var(--ds-bg-surface)',
                }}
            >
                <div className="sc-stack" style={{ padding: 'var(--ds-space-3)', gap: 'var(--ds-space-2)' }}>
                    {items.map((id) => (
                        <div
                            key={id}
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                gap: 'var(--ds-space-2)',
                            }}
                        >
                            <code style={{ fontFamily: 'var(--ds-font-family-mono)' }}>{id}</code>
                            <Badge tone="outline">Open</Badge>
                        </div>
                    ))}
                </div>
            </ScrollArea>
        </Section>
    )
}
