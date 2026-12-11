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
		<div className="ds-docs-home-example-wide" style={{ minHeight }}>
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
		<div className="ds-docs-home-split">
			<div>
				<p className="ds-docs-home-split-label">Styled</p>
				<div className="ds-docs-home-split-demo">
					<Switch label="Email me updates" defaultChecked />
					<Button>Save</Button>
				</div>
			</div>
			<div>
				<p className="ds-docs-home-split-label">Unstyled, with your CSS</p>
				<ShadowBox css={yourCss} className="ds-docs-home-split-demo">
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
				<div className="ds-docs-home-theme-fields">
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
		<div className="ds-docs-home-theme">
			<div className="ds-docs-home-theme-controls">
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
			<div className="ds-docs-home-theme-stack">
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
