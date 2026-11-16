/**
 * A small internal dashboard: an avatar menu opens "My profile" in a
 * popup; a "My incidents" section previews a few cards and slides over to
 * the full list on "View all". Either a mini card or a row in the full
 * list opens the same incident-detail popup.
 *
 * This file is real, type-checked component code — and, verbatim (via a
 * `?raw` import), the source shown in Storybook's live code editor. See
 * Examples.stories.tsx for how the two are wired together.
 */
import type { ListRecord } from "@servicenow/nui-core";
import type { JSONSchema7 } from "json-schema";
import { useEffect, useState } from "react";
import {
	Avatar,
	Badge,
	Button,
	Card,
	CardBody,
	CardHeader,
	CardSubtitle,
	CardTitle,
	Dialog,
	DialogContent,
	DialogTitle,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
	Heading,
	NowField,
	NowForm,
	NowList,
	Progress,
	Switch,
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "../index";
import { listColumns, listRecords, sysUserFixture } from "./fixtures";

type MiniIncident = {
	sysId: string;
	number: string;
	shortDescription: string;
	priority: { value: string; label: string };
	state: { value: string; label: string };
};

// A curated "my incidents" set for the mini cards — separate from the
// `listRecords` fixture used for "View all" below.
const myIncidents: MiniIncident[] = [
	{
		sysId: "mi1",
		number: "INC0010001",
		shortDescription: "Email is down",
		priority: { value: "1", label: "1 - Critical" },
		state: { value: "2", label: "In Progress" },
	},
	{
		sysId: "mi2",
		number: "INC0010004",
		shortDescription: "Laptop won't boot after update",
		priority: { value: "2", label: "2 - High" },
		state: { value: "2", label: "In Progress" },
	},
	{
		sysId: "mi3",
		number: "INC0010006",
		shortDescription: "VPN certificate expired",
		priority: { value: "2", label: "2 - High" },
		state: { value: "1", label: "New" },
	},
	{
		sysId: "mi4",
		number: "INC0010007",
		shortDescription: "Monitor flickering intermittently",
		priority: { value: "4", label: "4 - Low" },
		state: { value: "6", label: "Resolved" },
	},
];

// A small, purpose-built schema for the incident popup — just the fields
// worth quick-editing from a dashboard card, not the full incident form.
const incidentSchema = {
	type: "object",
	properties: {
		short_description: {
			type: "string",
			title: "Short description",
			maxLength: 160,
		},
		priority: {
			type: "string",
			title: "Priority",
			oneOf: [
				{ const: "1", title: "1 - Critical" },
				{ const: "2", title: "2 - High" },
				{ const: "3", title: "3 - Moderate" },
				{ const: "4", title: "4 - Low" },
			],
		},
		state: {
			type: "string",
			title: "State",
			oneOf: [
				{ const: "1", title: "New" },
				{ const: "2", title: "In Progress" },
				{ const: "6", title: "Resolved" },
				{ const: "7", title: "Closed" },
			],
		},
	},
} as JSONSchema7;

function incidentFormData(incident: MiniIncident): Record<string, unknown> {
	return {
		short_description: incident.shortDescription,
		priority: incident.priority.value,
		state: incident.state.value,
	};
}

// `listRecords` stores display labels only (no codes), so a row clicked in
// the full list needs this lookup to feed the same code-based
// `incidentSchema` as the mini cards.
const PRIORITY_CODES: Record<string, string> = {
	"1 - Critical": "1",
	"2 - High": "2",
	"3 - Moderate": "3",
	"4 - Low": "4",
};

const STATE_CODES: Record<string, string> = {
	New: "1",
	"In Progress": "2",
	Resolved: "6",
	Closed: "7",
};

function incidentFormDataFromRecord(
	record: ListRecord,
): Record<string, unknown> {
	return {
		short_description: record.fields.short_description?.value ?? "",
		priority: PRIORITY_CODES[record.fields.priority?.value ?? ""] ?? "",
		state: STATE_CODES[record.fields.state?.value ?? ""] ?? "",
	};
}

// A quick, at-a-glance priority → Badge tone mapping for the mini cards.
function priorityTone(
	priority: string,
): "negative" | "caution" | "accent" | "neutral" {
	if (priority.startsWith("1")) return "negative";
	if (priority.startsWith("2")) return "caution";
	if (priority.startsWith("3")) return "accent";
	return "neutral";
}

// Fields shown in the profile popup (mirrors the <NowField> children
// below) — drives the completeness bar, so both stay in sync automatically.
const PROFILE_FIELDS = [
	"first_name",
	"last_name",
	"title",
	"department",
	"email",
	"phone",
];

export default function DashboardExample() {
	const [theme, setTheme] = useState<"light" | "dark">("light");
	const [profileOpen, setProfileOpen] = useState(false);
	const [profileData, setProfileData] = useState<Record<string, unknown>>(
		sysUserFixture.data,
	);
	const [expanded, setExpanded] = useState(false);
	// The incident popup opens from a number + form data pair, whether the
	// click came from a mini card (MiniIncident) or a full-list row
	// (ListRecord) — both are normalized to this shape before opening.
	const [selectedNumber, setSelectedNumber] = useState<string | null>(null);
	const [incidentData, setIncidentData] = useState<Record<string, unknown>>({});

	const openIncident = (number: string, data: Record<string, unknown>) => {
		setSelectedNumber(number);
		setIncidentData(data);
	};

	const filledProfileFields = PROFILE_FIELDS.filter((field) =>
		Boolean(profileData[field]),
	).length;
	const profileCompletion = Math.round(
		(filledProfileFields / PROFILE_FIELDS.length) * 100,
	);

	// Dialog/DropdownMenu content renders through a Radix Portal straight
	// into `document.body` — outside this component's own DOM subtree — so
	// `data-theme` on our wrapper div alone never reaches it (CSS variable
	// inheritance follows the real DOM, not the React tree). Mirroring the
	// attribute onto <body> covers portaled content too.
	useEffect(() => {
		document.body.setAttribute("data-theme", theme);
		return () => {
			document.body.removeAttribute("data-theme");
		};
	}, [theme]);

	return (
		<TooltipProvider>
			<div
				data-theme={theme}
				style={{
					display: "flex",
					flexDirection: "column",
					gap: "var(--ds-space-6)",
					maxWidth: 720,
					margin: "0 auto",
					padding: "var(--ds-space-6)",
					borderRadius: "var(--ds-radius-lg)",
					background: "var(--ds-bg-page)",
					color: "var(--ds-text-primary)",
					transition: "background-color 200ms ease, color 200ms ease",
				}}
			>
				<header
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						paddingBottom: "var(--ds-space-4)",
						borderBottom: "1px solid var(--ds-border-subtle)",
					}}
				>
					<strong style={{ fontSize: "var(--ds-font-size-xl)" }}>Home</strong>
					<DropdownMenu>
						<Tooltip>
							<TooltipTrigger asChild>
								<DropdownMenuTrigger asChild>
									<Button
										variant="bare"
										iconOnly
										aria-label="Open account menu"
										style={{ borderRadius: "50%" }}
									>
										<Avatar fallback="JD" />
									</Button>
								</DropdownMenuTrigger>
							</TooltipTrigger>
							<TooltipContent>John Doe</TooltipContent>
						</Tooltip>
						<DropdownMenuContent align="end">
							<DropdownMenuItem onSelect={() => setProfileOpen(true)}>
								My profile
							</DropdownMenuItem>
							<DropdownMenuSeparator />
							<DropdownMenuSub>
								<DropdownMenuSubTrigger>Change theme</DropdownMenuSubTrigger>
								<DropdownMenuSubContent>
									<DropdownMenuRadioGroup
										value={theme}
										onValueChange={(value) =>
											setTheme(value === "dark" ? "dark" : "light")
										}
									>
										<DropdownMenuRadioItem value="light">
											Light
										</DropdownMenuRadioItem>
										<DropdownMenuRadioItem value="dark">
											Dark
										</DropdownMenuRadioItem>
									</DropdownMenuRadioGroup>
								</DropdownMenuSubContent>
							</DropdownMenuSub>
						</DropdownMenuContent>
					</DropdownMenu>
				</header>

				<Heading level={2}>Welcome, John Doe</Heading>

				<Card>
					<CardHeader>
						<CardTitle>My incidents</CardTitle>
						<Switch
							checked={expanded}
							onCheckedChange={setExpanded}
							label="View all"
						/>
					</CardHeader>

					<CardBody>
						<div style={{ overflow: "hidden" }}>
							<div
								style={{
									display: "flex",
									alignItems: "flex-start",
									width: "200%",
									transform: expanded ? "translateX(-50%)" : "translateX(0%)",
									transition: "transform 300ms ease",
								}}
							>
								{/* The off-screen panel collapses so it doesn't set the card's
								    height, and is inert so Tab can't reach it. */}
								<div
									inert={expanded}
									style={{
										width: "50%",
										height: expanded ? 0 : undefined,
										display: "grid",
										gridTemplateColumns: "repeat(2, 1fr)",
										gap: "var(--ds-space-3)",
									}}
								>
									{myIncidents.map((incident) => (
										<Card
											key={incident.sysId}
											interactive
											role="button"
											tabIndex={0}
											onClick={() =>
												openIncident(
													incident.number,
													incidentFormData(incident),
												)
											}
											onKeyDown={(event) => {
												if (event.key !== "Enter" && event.key !== " ") return;
												event.preventDefault();
												openIncident(
													incident.number,
													incidentFormData(incident),
												);
											}}
										>
											<CardHeader>
												<CardTitle>{incident.number}</CardTitle>
												<Badge tone={priorityTone(incident.priority.value)}>
													{incident.priority.label}
												</Badge>
											</CardHeader>
											<CardBody>
												<CardSubtitle>{incident.shortDescription}</CardSubtitle>
											</CardBody>
										</Card>
									))}
								</div>
								<div
									inert={!expanded}
									style={{ width: "50%", height: expanded ? undefined : 0 }}
								>
									<NowList
										records={listRecords}
										columns={listColumns}
										caption="All incidents"
										onRowClick={(record) =>
											openIncident(
												record.fields.number?.value ?? record.sysId,
												incidentFormDataFromRecord(record),
											)
										}
									/>
								</div>
							</div>
						</div>
					</CardBody>
				</Card>

				<Dialog open={profileOpen} onOpenChange={setProfileOpen}>
					<DialogContent>
						<DialogTitle>My profile</DialogTitle>
						<div
							style={{
								display: "flex",
								flexDirection: "column",
								gap: "var(--ds-space-1)",
								marginBottom: "var(--ds-space-4)",
							}}
						>
							<div
								style={{
									display: "flex",
									justifyContent: "space-between",
									fontSize: "var(--ds-font-size-sm)",
									color: "var(--ds-text-secondary)",
								}}
							>
								<span>Profile completeness</span>
								<span>{profileCompletion}%</span>
							</div>
							<Progress
								value={profileCompletion}
								tone={profileCompletion === 100 ? "positive" : "accent"}
							/>
						</div>
						<NowForm
							schema={sysUserFixture.schema}
							ui={sysUserFixture.ui}
							data={profileData}
							onChange={setProfileData}
							actions={{
								submit: { onSubmit: () => setProfileOpen(false) },
							}}
							selective
						>
							<NowField name="first_name" />
							<NowField name="last_name" />
							<NowField name="title" />
							<NowField name="department" />
							<NowField name="email" readOnly />
							<NowField name="phone" />
						</NowForm>
					</DialogContent>
				</Dialog>

				<Dialog
					open={selectedNumber !== null}
					onOpenChange={(open) => {
						if (!open) setSelectedNumber(null);
					}}
				>
					<DialogContent>
						<DialogTitle>{selectedNumber}</DialogTitle>
						<NowForm
							schema={incidentSchema}
							data={incidentData}
							onChange={setIncidentData}
							actions={{
								submit: { onSubmit: () => setSelectedNumber(null) },
							}}
						/>
					</DialogContent>
				</Dialog>
			</div>
		</TooltipProvider>
	);
}
