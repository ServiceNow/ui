"use client";

import { Avatar } from "@servicenow/ui-react/Avatar";
import { Badge, type BadgeTone } from "@servicenow/ui-react/Badge";
import { Button } from "@servicenow/ui-react/Button";
import {
	Card,
	CardBody,
	CardFooter,
	CardHeader,
	CardSubtitle,
	CardTitle,
} from "@servicenow/ui-react/Card";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogTitle,
	DialogTrigger,
} from "@servicenow/ui-react/Dialog";
import { Field, Input } from "@servicenow/ui-react/Input";
import { NotificationMessage } from "@servicenow/ui-react/NotificationMessage";
import { Progress } from "@servicenow/ui-react/Progress";
import { RadioGroup, RadioGroupItem } from "@servicenow/ui-react/RadioGroup";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@servicenow/ui-react/Select";
import { Switch } from "@servicenow/ui-react/Switch";
import { Textarea } from "@servicenow/ui-react/Textarea";
import { ToggleGroup, ToggleGroupItem } from "@servicenow/ui-react/Toggle";
import Link from "next/link";
import { useState } from "react";

/** A ToggleGroup in single mode reports "" when the active item is clicked
 * again. Keep the current choice instead. */
function useSingle(initial: string) {
	const [value, setValue] = useState(initial);
	return [value, (next: string) => next && setValue(next)] as const;
}

const catalog = [
	{
		id: "laptop",
		category: "Hardware",
		name: 'MacBook Pro 14"',
		text: "32 GB memory, delivered in 3 days.",
		tag: "In stock",
		tone: "positive" as BadgeTone,
	},
	{
		id: "desk",
		category: "Hardware",
		name: "Standing desk",
		text: "Electric, with a memory preset.",
		tag: "Low stock",
		tone: "caution" as BadgeTone,
	},
	{
		id: "design",
		category: "Software",
		name: "Design suite",
		text: "Annual license for one seat.",
		tag: "Needs approval",
		tone: "accent" as BadgeTone,
	},
	{
		id: "ide",
		category: "Software",
		name: "Code editor",
		text: "Team plan with shared settings.",
		tag: "Instant",
		tone: "neutral" as BadgeTone,
	},
	{
		id: "vpn",
		category: "Access",
		name: "VPN access",
		text: "Remote access for contractors.",
		tag: "Instant",
		tone: "neutral" as BadgeTone,
	},
	{
		id: "drive",
		category: "Access",
		name: "Shared drive",
		text: "Read and write for a team folder.",
		tag: "Needs approval",
		tone: "accent" as BadgeTone,
	},
];

function CatalogWidget() {
	const [category, setCategory] = useSingle("All");
	const [query, setQuery] = useState("");
	const [ordered, setOrdered] = useState<string[]>([]);
	const shown = catalog
		.filter((c) => category === "All" || c.category === category)
		.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()))
		.slice(0, 4);

	return (
		<Card className="ds-docs-collage-catalog">
			<CardHeader>
				<div>
					<CardTitle>Service catalog</CardTitle>
					<CardSubtitle>Request what you need to work</CardSubtitle>
				</div>
				<Badge tone="accent">{ordered.length} in cart</Badge>
			</CardHeader>
			<CardBody>
				<div className="ds-docs-collage-toolbar">
					<Input
						aria-label="Search the catalog"
						placeholder="Search the catalog"
						value={query}
						onChange={(event) => setQuery(event.target.value)}
					/>
					<ToggleGroup
						type="single"
						value={category}
						onValueChange={setCategory}
						aria-label="Category"
					>
						{["All", "Hardware", "Software", "Access"].map((c) => (
							<ToggleGroupItem key={c} value={c}>
								{c}
							</ToggleGroupItem>
						))}
					</ToggleGroup>
				</div>
				<div className="ds-docs-collage-items">
					{shown.map((item) => {
						const added = ordered.includes(item.id);
						return (
							<Card key={item.id} className="ds-docs-collage-item">
								<CardHeader>
									<div>
										<CardTitle>{item.name}</CardTitle>
										<CardSubtitle>{item.text}</CardSubtitle>
									</div>
								</CardHeader>
								<CardFooter className="ds-docs-collage-item-footer">
									<Badge tone={item.tone} dot>
										{item.tag}
									</Badge>
									<Button
										size="sm"
										variant={added ? "secondary" : "primary"}
										onClick={() =>
											setOrdered((prev) =>
												added
													? prev.filter((id) => id !== item.id)
													: [...prev, item.id],
											)
										}
									>
										{added ? "Remove" : "Add to cart"}
									</Button>
								</CardFooter>
							</Card>
						);
					})}
					{shown.length === 0 && <p>No catalog items match.</p>}
				</div>
			</CardBody>
		</Card>
	);
}

const incidents = [
	{
		n: "INC0010023",
		title: "Email isn't syncing on mobile",
		who: "AT",
		state: "progress",
	},
	{
		n: "INC0010031",
		title: "VPN drops from the Munich office",
		who: "BA",
		state: "new",
	},
	{
		n: "INC0010040",
		title: "Printer on floor 3 is offline",
		who: "LB",
		state: "hold",
	},
	{
		n: "INC0010047",
		title: "Password reset loop on the portal",
		who: "AT",
		state: "progress",
	},
	{
		n: "INC0010052",
		title: "Laptop battery swells",
		who: "BA",
		state: "resolved",
	},
];

const states: Record<string, { label: string; tone: BadgeTone }> = {
	new: { label: "New", tone: "neutral" },
	progress: { label: "In progress", tone: "accent" },
	hold: { label: "On hold", tone: "caution" },
	resolved: { label: "Resolved", tone: "positive" },
};

function QueueWidget() {
	const [filter, setFilter] = useSingle("all");
	const shown = incidents.filter((i) => filter === "all" || i.state === filter);

	return (
		<Card>
			<CardHeader>
				<div>
					<CardTitle>My incidents</CardTitle>
					<CardSubtitle>Filter by state</CardSubtitle>
				</div>
			</CardHeader>
			<CardBody>
				<ToggleGroup
					type="single"
					value={filter}
					onValueChange={setFilter}
					aria-label="State"
					className="ds-docs-collage-pills"
				>
					<ToggleGroupItem value="all">
						All <Badge size="xs">{incidents.length}</Badge>
					</ToggleGroupItem>
					{Object.entries(states).map(([value, s]) => (
						<ToggleGroupItem key={value} value={value}>
							{s.label}{" "}
							<Badge size="xs">
								{incidents.filter((i) => i.state === value).length}
							</Badge>
						</ToggleGroupItem>
					))}
				</ToggleGroup>
				<ul className="ds-docs-collage-rows">
					{shown.map((i) => (
						<li key={i.n}>
							<Avatar fallback={i.who} alt={i.who} />
							<span className="ds-docs-collage-row-text">
								<span>{i.title}</span>
								<span>{i.n}</span>
							</span>
							<Badge tone={states[i.state].tone} dot>
								{states[i.state].label}
							</Badge>
						</li>
					))}
				</ul>
			</CardBody>
		</Card>
	);
}

const approvals = [
	{
		id: "a1",
		title: "Design suite license",
		from: "Beth Anglin",
		cost: "$660 a year",
		reason: "Needed to edit the brand assets for the spring launch.",
		sla: 72,
	},
	{
		id: "a2",
		title: "Standing desk",
		from: "Lucius Bagnoli",
		cost: "$540",
		reason: "Recommended after an ergonomics review.",
		sla: 91,
	},
];

type Approval = (typeof approvals)[number];

function ApprovalDialog({
	approval,
	onDecide,
}: {
	approval: Approval;
	onDecide: (approved: boolean) => void;
}) {
	const commentId = `collage-comment-${approval.id}`;
	return (
		<Dialog>
			<DialogTrigger asChild>
				<Button size="sm" variant="secondary">
					View
				</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogTitle>{approval.title}</DialogTitle>
				<DialogDescription>
					Requested by {approval.from}. Approve it to send it to fulfillment.
				</DialogDescription>
				<div className="ds-docs-collage-stack">
					<dl className="ds-docs-collage-details">
						<dt>Cost</dt>
						<dd>{approval.cost}</dd>
						<dt>Reason</dt>
						<dd>{approval.reason}</dd>
						<dt>SLA</dt>
						<dd>{approval.sla}% elapsed</dd>
					</dl>
					<Field label="Comment" htmlFor={commentId}>
						<Textarea id={commentId} rows={3} placeholder="Optional" />
					</Field>
				</div>
				<DialogFooter>
					<DialogClose asChild>
						<Button variant="secondary" onClick={() => onDecide(false)}>
							Reject
						</Button>
					</DialogClose>
					<DialogClose asChild>
						<Button onClick={() => onDecide(true)}>Approve</Button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

function ApprovalsWidget() {
	const [decided, setDecided] = useState<Record<string, boolean>>({});

	return (
		<Card>
			<CardHeader>
				<div>
					<CardTitle>Approvals</CardTitle>
					<CardSubtitle>Waiting on you</CardSubtitle>
				</div>
			</CardHeader>
			<CardBody>
				<div className="ds-docs-collage-stack">
					{approvals.map((a) => {
						const decision = decided[a.id];
						return (
							<div key={a.id} className="ds-docs-collage-approval">
								<span className="ds-docs-collage-row-text">
									<span>{a.title}</span>
									<span>Requested by {a.from}</span>
								</span>
								<Progress
									value={a.sla}
									tone={a.sla > 85 ? "negative" : "caution"}
									aria-label={`SLA elapsed for ${a.title}`}
								/>
								<div className="ds-docs-collage-actions">
									{decision === undefined ? (
										<ApprovalDialog
											approval={a}
											onDecide={(approved) =>
												setDecided({ ...decided, [a.id]: approved })
											}
										/>
									) : (
										<>
											<Badge tone={decision ? "positive" : "negative"} dot>
												{decision ? "Approved" : "Rejected"}
											</Badge>
											<Button
												size="sm"
												variant="bare"
												onClick={() => {
													const next = { ...decided };
													delete next[a.id];
													setDecided(next);
												}}
											>
												Undo
											</Button>
										</>
									)}
								</div>
							</div>
						);
					})}
				</div>
			</CardBody>
		</Card>
	);
}

function RequestWidget() {
	const [urgency, setUrgency] = useState("normal");

	return (
		<Card>
			<CardHeader>
				<div>
					<CardTitle>Request a laptop</CardTitle>
					<CardSubtitle>Delivery details</CardSubtitle>
				</div>
			</CardHeader>
			<CardBody>
				<div className="ds-docs-collage-stack">
					<Field label="Deliver to" htmlFor="collage-site">
						<Select defaultValue="munich">
							<SelectTrigger id="collage-site">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="munich">Munich office</SelectItem>
								<SelectItem value="london">London office</SelectItem>
								<SelectItem value="remote">My home address</SelectItem>
							</SelectContent>
						</Select>
					</Field>
					<fieldset className="ds-docs-explorer-fieldset">
						<legend>Urgency</legend>
						<RadioGroup
							value={urgency}
							onValueChange={setUrgency}
							orientation="horizontal"
						>
							<RadioGroupItem value="normal" label="Normal" />
							<RadioGroupItem value="urgent" label="Urgent" />
						</RadioGroup>
					</fieldset>
				</div>
			</CardBody>
			<CardFooter>
				<Dialog>
					<DialogTrigger asChild>
						<Button>Submit request</Button>
					</DialogTrigger>
					<DialogContent>
						<DialogTitle>Submit request</DialogTitle>
						<DialogDescription>
							Your manager is asked to approve it before it ships.
						</DialogDescription>
						<DialogFooter>
							<DialogClose asChild>
								<Button variant="secondary">Cancel</Button>
							</DialogClose>
							<DialogClose asChild>
								<Button>Submit</Button>
							</DialogClose>
						</DialogFooter>
					</DialogContent>
				</Dialog>
			</CardFooter>
		</Card>
	);
}

function PreferencesWidget() {
	const [dismissed, setDismissed] = useState(false);

	return (
		<Card>
			<CardHeader>
				<div>
					<CardTitle>Notifications</CardTitle>
					<CardSubtitle>How we reach you</CardSubtitle>
				</div>
			</CardHeader>
			<CardBody>
				<div className="ds-docs-collage-stack">
					<Switch label="Email me on assignment" defaultChecked />
					<Switch label="Daily digest" defaultChecked={false} />
					{!dismissed && (
						<NotificationMessage
							level="caution"
							onDismiss={() => setDismissed(true)}
						>
							Two approvals expire today.
						</NotificationMessage>
					)}
				</div>
			</CardBody>
		</Card>
	);
}

export function ComponentExplorer() {
	return (
		<section
			className="ds-docs-explorer"
			aria-labelledby="ds-docs-explorer-title"
		>
			<div className="ds-docs-home-row-text">
				<h2 id="ds-docs-explorer-title">
					<Link href="/docs/react/showcase">
						Explore the building blocks
						<span aria-hidden="true" className="ds-docs-home-arrow">
							→
						</span>
					</Link>
				</h2>
				<span className="ds-docs-home-tag">React</span>
				<p>
					Every component is a building block for developers building ServiceNow
					UI applications. Combine them to make your own screens.
				</p>
			</div>
			<div className="ds-docs-home-frame ds-docs-collage-frame">
				<div className="ds-docs-collage">
					<div className="ds-docs-collage-a">
						<CatalogWidget />
					</div>
					<div className="ds-docs-collage-b">
						<QueueWidget />
					</div>
					<div className="ds-docs-collage-c">
						<ApprovalsWidget />
					</div>
					<div className="ds-docs-collage-d">
						<RequestWidget />
					</div>
					<div className="ds-docs-collage-e">
						<PreferencesWidget />
					</div>
				</div>
			</div>
		</section>
	);
}
