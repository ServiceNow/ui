"use client";

/**
 * Live examples for the home page. Each renders real library components.
 */

import { Badge } from "@servicenow/nui-react/Badge";
import { Button } from "@servicenow/nui-react/Button";
import {
	Card,
	CardBody,
	CardFooter,
	CardHeader,
	CardSubtitle,
	CardTitle,
} from "@servicenow/nui-react/Card";
import { Field, Input } from "@servicenow/nui-react/Input";
import { NowList } from "@servicenow/nui-react/NowList";
import { RadioGroup, RadioGroupItem } from "@servicenow/nui-react/RadioGroup";
import { Switch } from "@servicenow/nui-react/Switch";
import { Button as UnstyledButton } from "@servicenow/nui-react/unstyled/Button";
import { Switch as UnstyledSwitch } from "@servicenow/nui-react/unstyled/Switch";
import { type CSSProperties, type ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { basePath } from "@/lib/base-path";
import {
	listColumns,
	listRecords,
} from "../../../../packages/react/src/stories/fixtures";

/* ----- Forms and lists ----- */

// Three columns, so the filter row fits the example's width.
const columns = listColumns.filter((c) =>
	["number", "short_description", "state"].includes(c.field),
);

/**
 * The list's filter toggle shows and hides a row, which would change the
 * example's height and shift the page. This keeps the box at the tallest
 * height the list has had at the current width.
 */
function useStableHeight() {
	const [content, setContent] = useState<HTMLDivElement | null>(null);
	const [minHeight, setMinHeight] = useState(0);

	useEffect(() => {
		if (!content) return;
		let width = 0;
		let tallest = 0;
		const observer = new ResizeObserver(([entry]) => {
			const { width: w, height: h } = entry.contentRect;
			// A new width reflows the list, so start over from its new height.
			if (w !== width) {
				width = w;
				tallest = h;
			} else {
				tallest = Math.max(tallest, h);
			}
			setMinHeight(tallest);
		});
		observer.observe(content);
		return () => observer.disconnect();
	}, [content]);

	return { ref: setContent, minHeight };
}

export function ListExample() {
	const { ref, minHeight } = useStableHeight();

	return (
		<div className="nui-home-example-wide" style={{ minHeight }}>
			<div ref={ref}>
				<NowList
					records={listRecords}
					columns={columns}
					caption="Open incidents"
				/>
			</div>
		</div>
	);
}

/* ----- Styled or unstyled ----- */

/**
 * The unstyled entry keeps the same `ds-*` class names, and this page already
 * loads the styled CSS for them. A shadow root keeps that CSS out, so the
 * right-hand side shows only the stylesheet passed in.
 */
function ShadowBox({
	css,
	className,
	children,
}: {
	css: string;
	className?: string;
	children: ReactNode;
}) {
	const [host, setHost] = useState<HTMLDivElement | null>(null);
	const [root, setRoot] = useState<ShadowRoot | null>(null);

	useEffect(() => {
		if (host && !root) {
			setRoot(host.shadowRoot ?? host.attachShadow({ mode: "open" }));
		}
	}, [host, root]);

	return (
		// The host lays out the shadow content, so page CSS can arrange it
		// without reaching inside.
		<div ref={setHost} className={className}>
			{root &&
				createPortal(
					<>
						<style>{css}</style>
						{children}
					</>,
					root,
				)}
		</div>
	);
}

const yourCss = `.ds-switch-row {
	display: inline-flex;
	align-items: center;
	gap: 10px;
	cursor: pointer;
}

.ds-switch {
	all: unset;
	width: 44px;
	height: 22px;
	border: 2px solid currentColor;
	border-radius: 4px;
	cursor: pointer;
}

.ds-switch__thumb {
	display: block;
	width: 14px;
	height: 14px;
	margin: 4px;
	border-radius: 2px;
	background: currentColor;
	transition: transform 150ms;
}

.ds-switch[data-state="checked"] .ds-switch__thumb {
	transform: translateX(22px);
}

.ds-button {
	all: unset;
	padding: 6px 16px;
	border: 2px solid currentColor;
	border-radius: 4px;
	font-weight: 600;
	cursor: pointer;
}

.ds-switch:focus-visible,
.ds-button:focus-visible {
	outline: 2px solid currentColor;
	outline-offset: 3px;
}`;

export function StylingExample() {
	return (
		<div className="nui-home-split">
			<div>
				<p className="nui-home-split-label">Styled</p>
				<div className="nui-home-split-demo">
					<Switch label="Email me updates" defaultChecked />
					<Button>Save</Button>
				</div>
			</div>
			<div>
				<p className="nui-home-split-label">Unstyled, with your CSS</p>
				<ShadowBox css={yourCss} className="nui-home-split-demo">
					<UnstyledSwitch label="Email me updates" defaultChecked />
					<UnstyledButton>Save</UnstyledButton>
				</ShadowBox>
			</div>
		</div>
	);
}

/* ----- Tokens and density ----- */

const brands = {
	navy: { label: "Horizon navy", style: {} },
	green: {
		label: "Green",
		style: {
			"--ds-color-accent-7": "var(--ds-color-positive-7)",
			"--ds-color-accent-8": "var(--ds-color-positive-8)",
			"--ds-color-accent-9": "var(--ds-color-positive-9)",
		},
	},
	blue: {
		label: "Blue",
		style: {
			"--ds-color-accent-7": "var(--ds-text-accent)",
			"--ds-color-accent-8":
				"color-mix(in oklab, var(--ds-text-accent) 85%, black)",
			"--ds-color-accent-9":
				"color-mix(in oklab, var(--ds-text-accent) 70%, black)",
		},
	},
} as const;

type Brand = keyof typeof brands;
type Density = "normal" | "comfy" | "cozy";

function SampleChange({ idPrefix }: { idPrefix: string }) {
	return (
		<Card>
			<CardHeader>
				<div>
					<CardTitle>Change request</CardTitle>
					<CardSubtitle>CHG0030045</CardSubtitle>
				</div>
				<Badge tone="caution" dot>
					Awaiting approval
				</Badge>
			</CardHeader>
			<CardBody>
				<div className="nui-home-theme-fields">
					<Field label="Assigned to" htmlFor={`${idPrefix}-assigned`}>
						<Input id={`${idPrefix}-assigned`} defaultValue="Beth Anglin" />
					</Field>
					<Switch label="Notify the change board" defaultChecked />
				</div>
			</CardBody>
			<CardFooter>
				<Button variant="secondary">Reject</Button>
				<Button>Approve</Button>
			</CardFooter>
		</Card>
	);
}

export function ThemeExample() {
	const [brand, setBrand] = useState<Brand>("green");
	const [density, setDensity] = useState<Density>("comfy");

	return (
		<div className="nui-home-theme">
			<div className="nui-home-theme-controls">
				<fieldset>
					<legend>Primary color</legend>
					<RadioGroup
						value={brand}
						onValueChange={(v) => setBrand(v as Brand)}
						orientation="horizontal"
					>
						{(Object.keys(brands) as Brand[]).map((key) => (
							<RadioGroupItem key={key} value={key} label={brands[key].label} />
						))}
					</RadioGroup>
				</fieldset>
				<fieldset>
					<legend>Density</legend>
					<RadioGroup
						value={density}
						onValueChange={(v) => setDensity(v as Density)}
						orientation="horizontal"
					>
						<RadioGroupItem value="cozy" label="Cozy" />
						<RadioGroupItem value="normal" label="Normal" />
						<RadioGroupItem value="comfy" label="Comfy" />
					</RadioGroup>
				</fieldset>
			</div>

			{/* A hidden copy at the tallest density (comfy) reserves the space, so
			    switching density changes the card but not the height of the
			    example, and the text beside it stays still. */}
			<div className="nui-home-theme-stack">
				<div data-density="comfy" aria-hidden="true" inert>
					<SampleChange idPrefix="home-theme-sizer" />
				</div>
				<div
					data-density={density === "normal" ? undefined : density}
					style={brands[brand].style as CSSProperties}
				>
					<SampleChange idPrefix="home-theme" />
				</div>
			</div>
		</div>
	);
}

/* ----- Agents ----- */

/**
 * Lucide's `bot` icon (lucide-static v0.460.0, ISC License, Copyright (c)
 * Lucide Contributors 2022), sized to the 15px Radix icons, which have no robot.
 */
function RobotIcon() {
	return (
		<svg
			width="15"
			height="15"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M12 8V4H8" />
			<rect width="16" height="12" x="4" y="8" rx="2" />
			<path d="M2 14h2" />
			<path d="M20 14h2" />
			<path d="M15 13v2" />
			<path d="M9 13v2" />
		</svg>
	);
}

export function AgentPrompt() {
	const [origin, setOrigin] = useState("");
	const [copied, setCopied] = useState(false);

	useEffect(() => setOrigin(window.location.origin), []);

	useEffect(() => {
		if (!copied) return;
		const timer = setTimeout(() => setCopied(false), 2000);
		return () => clearTimeout(timer);
	}, [copied]);

	const prompt = `Before you write code with @servicenow/nui-react, read ${origin}${basePath}/llms.txt. It links every docs page as Markdown. Open the page for each component you use and follow its examples.`;

	return (
		<p className="nui-home-agent">
			Using a coding agent?
			<Button
				variant="secondary"
				size="sm"
				onClick={async () => {
					await navigator.clipboard.writeText(prompt);
					setCopied(true);
				}}
			>
				<span className="nui-home-swap">
					<span data-shown={!copied}>Copy a prompt for it</span>
					<span data-shown={copied} className="nui-home-beep">
						<RobotIcon />
						Beep boop, copied!
					</span>
				</span>
			</Button>
		</p>
	);
}
