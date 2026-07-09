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
import type { ListRecord } from "@servicenow/core-components";
import type { JSONSchema7 } from "json-schema";
import { useEffect, useState } from "react";
import {
	Avatar,
	Badge,
	Button,
	Card,
	CardBody,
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
	NowList,
	NowSchemaField,
	NowSchemaForm,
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

// Fields shown in the profile popup (mirrors the <NowSchemaField> children
// below) — drives the completeness bar, so both stay in sync automatically.
const PROFILE_FIELDS = [
	"first_name",
	"last_name",
	"title",
	"department",
	"email",
	"phone",
];

// Dark theme for this demo only — NOT a library feature. Every component
// reads colors exclusively through the --ds-* tokens (never a raw value),
// so overriding just these under `[data-theme="dark"]` re-themes the whole
// tree with no component-level changes needed; rendered as a plain <style>
// tag below rather than added to the library's tokens.css, so it only ever
// applies while this story is mounted.
//
// --ds-bg-selected is deliberately left alone (unlike --ds-bg-hover/-active
// below): Menu.css/NavigationMenu.css/Select.css/Toggle.css pair it with
// --ds-color-accent-9 for the text — a near-black color also reused as
// Badge/Avatar's on-tint text — so overriding just the background half of
// that pairing would leave dark near-black text sitting on a dark
// background. Its existing pale-blue value already reads as a clear
// "selected" highlight against a dark surface. --ds-bg-hover/-active don't
// have this conflict — every rule that uses them (NowList row hover,
// NowListFilters' toggle/pager, Dialog's close button, Accordion, ...)
// pairs them with --ds-text-primary/-secondary instead, which IS overridden
// below, so they need to become dark too or that text goes light-on-light.
const DARK_THEME_CSS = `
[data-theme="dark"] {
	--ds-bg-page: rgb(18, 20, 22);
	--ds-bg-surface: rgb(28, 31, 34);
	--ds-bg-surface-raised: rgb(36, 40, 44);
	--ds-bg-subtle: rgb(40, 44, 48);
	--ds-bg-hover: rgb(48, 53, 58);
	--ds-bg-active: rgb(56, 62, 68);
	--ds-bg-disabled: rgb(40, 44, 48);
	--ds-bg-overlay: rgba(0, 0, 0, 0.7);

	--ds-text-primary: rgb(230, 236, 238);
	--ds-text-secondary: rgb(180, 190, 194);
	--ds-text-tertiary: rgb(140, 152, 158);
	--ds-text-disabled: rgb(140, 152, 158);

	--ds-border-subtle: rgb(45, 50, 55);
	--ds-border-default: rgb(60, 66, 72);
	--ds-border-strong: rgb(80, 88, 95);
}
`;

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
					gap: 28,
					maxWidth: 720,
					margin: "0 auto",
					padding: 24,
					borderRadius: 16,
					background: "var(--ds-bg-page)",
					color: "var(--ds-text-primary)",
					transition: "background-color 200ms ease, color 200ms ease",
				}}
			>
				<style>{DARK_THEME_CSS}</style>
				<header
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						paddingBottom: 16,
						borderBottom: "1px solid var(--ds-border-subtle)",
					}}
				>
					<strong style={{ fontSize: 18, letterSpacing: 0.2 }}>Home</strong>
					<DropdownMenu>
						<Tooltip>
							<TooltipTrigger asChild>
								<DropdownMenuTrigger asChild>
									<Button
										variant="ghost"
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

				<h2 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>
					Welcome, John Doe
				</h2>

				<section
					style={{
						padding: 20,
						borderRadius: 16,
						border: "1px solid var(--ds-border-subtle)",
						background: "var(--ds-bg-subtle)",
					}}
				>
					<div
						style={{
							display: "flex",
							justifyContent: "space-between",
							alignItems: "center",
							marginBottom: 16,
						}}
					>
						<h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>
							My incidents
						</h3>
						<Switch
							checked={expanded}
							onCheckedChange={setExpanded}
							label="View all"
						/>
					</div>

					<div style={{ overflow: "hidden" }}>
						<div
							style={{
								display: "flex",
								width: "200%",
								transform: expanded ? "translateX(-50%)" : "translateX(0%)",
								transition: "transform 300ms ease",
							}}
						>
							<div
								style={{
									width: "50%",
									display: "grid",
									gridTemplateColumns: "repeat(2, 1fr)",
									gap: 12,
								}}
							>
								{myIncidents.map((incident) => (
									<Card
										key={incident.sysId}
										onClick={() =>
											openIncident(incident.number, incidentFormData(incident))
										}
										style={{
											borderRadius: 12,
											boxShadow: "0 1px 2px rgba(16, 24, 40, 0.06)",
											cursor: "pointer",
										}}
									>
										<CardBody
											style={{
												display: "flex",
												flexDirection: "column",
												gap: 6,
											}}
										>
											<div
												style={{
													display: "flex",
													justifyContent: "space-between",
													alignItems: "center",
												}}
											>
												<CardTitle style={{ fontSize: 14 }}>
													{incident.number}
												</CardTitle>
												<Badge tone={priorityTone(incident.priority.value)}>
													{incident.priority.label}
												</Badge>
											</div>
											<CardSubtitle style={{ fontSize: 13 }}>
												{incident.shortDescription}
											</CardSubtitle>
										</CardBody>
									</Card>
								))}
							</div>
							<div style={{ width: "50%" }}>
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
				</section>

				<Dialog open={profileOpen} onOpenChange={setProfileOpen}>
					<DialogContent>
						<DialogTitle>My profile</DialogTitle>
						<div
							style={{
								display: "flex",
								flexDirection: "column",
								gap: 4,
								marginBottom: 16,
							}}
						>
							<div
								style={{
									display: "flex",
									justifyContent: "space-between",
									fontSize: 12,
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
						<NowSchemaForm
							schema={sysUserFixture.schema}
							ui={sysUserFixture.ui}
							data={profileData}
							onChange={setProfileData}
							submitLabel="Save"
							onSubmit={() => setProfileOpen(false)}
							selective
						>
							<NowSchemaField name="first_name" />
							<NowSchemaField name="last_name" />
							<NowSchemaField name="title" />
							<NowSchemaField name="department" />
							<NowSchemaField name="email" readOnly />
							<NowSchemaField name="phone" />
						</NowSchemaForm>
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
						<NowSchemaForm
							schema={incidentSchema}
							data={incidentData}
							onChange={setIncidentData}
							submitLabel="Save"
							onSubmit={() => setSelectedNumber(null)}
						/>
					</DialogContent>
				</Dialog>
			</div>
		</TooltipProvider>
	);
}
