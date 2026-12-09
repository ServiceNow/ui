"use client";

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
import { Field, Input } from "@servicenow/ui-react/Input";
import { NowList } from "@servicenow/ui-react/NowList";
import { RadioGroup, RadioGroupItem } from "@servicenow/ui-react/RadioGroup";
import { Switch } from "@servicenow/ui-react/Switch";
import { Button as UnstyledButton } from "@servicenow/ui-react/unstyled/Button";
import { Switch as UnstyledSwitch } from "@servicenow/ui-react/unstyled/Switch";
import { type CSSProperties, type ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { track } from "@/lib/analytics";
import { basePath } from "@/lib/base-path";
import { useResetAfter } from "@/lib/use-reset-after";
import {
	listColumns,
	listRecords,
} from "../../../../packages/react/src/stories/fixtures";

// Three columns fit the example's width.
const columns = listColumns.filter((c) =>
	["number", "short_description", "state"].includes(c.field),
);

/** Keeps the box at its tallest height for the current width, so toggling the
 * filter row doesn't shift the page. */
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

/** A shadow root keeps the page's styled `ds-*` CSS out, so only `css`
 * applies. */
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

			{/* A hidden comfy copy reserves the height, so switching density
			    doesn't move the text beside it. */}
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

/** Lucide `bot` (lucide-static v0.460.0, ISC License, Copyright (c) Lucide
 * Contributors 2022). */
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
	const [copied, setCopied] = useResetAfter(2000);

	useEffect(() => setOrigin(window.location.origin), []);

	const prompt = `Read ${origin}${basePath}/llms.txt before you write code with @servicenow/ui-react. It links every docs page as Markdown. Open the page for each component you use and follow its examples.`;

	return (
		<div className="nui-home-agent">
			<p>Using a coding agent? Give it this prompt:</p>
			<div className="nui-home-install nui-home-agent-row">
				<code>
					{/* Hidden until the site's address is known, so the link doesn't
					    change under the reader. */}
					<span style={origin ? undefined : { visibility: "hidden" }}>
						{prompt}
					</span>
				</code>
				<button
					type="button"
					onClick={async () => {
						await navigator.clipboard.writeText(prompt);
						setCopied(true);
						track("agent_prompt_copied");
					}}
					aria-label={copied ? "Copied" : "Copy prompt"}
				>
					<span aria-hidden="true" data-shown={!copied}>
						Copy prompt
					</span>
					<span
						aria-hidden="true"
						data-shown={copied}
						className="nui-home-beep"
					>
						<RobotIcon />
						Beep boop, copied!
					</span>
				</button>
			</div>
		</div>
	);
}
