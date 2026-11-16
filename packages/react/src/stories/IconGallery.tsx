import type { ComponentType, SVGProps } from "react";
import { useMemo, useState } from "react";
import { Button } from "../components/Button";
import { Field, Input } from "../components/Input";
import * as IconSet from "../icons";
import { ZoomInIcon, ZoomOutIcon } from "../icons";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

const ICONS = Object.entries(IconSet as unknown as Record<string, Icon>)
	.filter(([name]) => name.endsWith("Icon"))
	.sort(([a], [b]) => a.localeCompare(b));

/** Rendered glyph sizes (px) the zoom buttons step through. */
const ICON_SIZES = [16, 20, 24, 32, 48, 64] as const;
const DEFAULT_SIZE_INDEX = 1; // 20px

const importLine = (name: string) =>
	`import { ${name} } from "@servicenow/nui-react/icons";`;

/** Searchable grid of every icon; a click copies its import line. */
export function IconGallery() {
	const [query, setQuery] = useState("");
	const [copied, setCopied] = useState<string | null>(null);
	const [sizeIndex, setSizeIndex] = useState(DEFAULT_SIZE_INDEX);
	const iconSize = ICON_SIZES[sizeIndex];

	const shown = useMemo(() => {
		const q = query.trim().toLowerCase();
		return q ? ICONS.filter(([name]) => name.toLowerCase().includes(q)) : ICONS;
	}, [query]);

	const copy = async (name: string) => {
		try {
			await navigator.clipboard.writeText(importLine(name));
			setCopied(name);
		} catch {
			// Clipboard access can be blocked in an iframe; nothing to undo.
			setCopied(null);
		}
	};

	return (
		<div style={{ display: "grid", gap: "var(--ds-space-4)" }}>
			<div
				style={{
					display: "flex",
					flexWrap: "wrap",
					alignItems: "flex-end",
					gap: "var(--ds-space-4)",
				}}
			>
				<div style={{ flex: "1 1 240px", maxWidth: 320 }}>
					<Field label="Search icons" htmlFor="icon-search">
						<Input
							id="icon-search"
							type="search"
							placeholder="e.g. trash, chevron"
							value={query}
							onChange={(e) => setQuery(e.target.value)}
						/>
					</Field>
				</div>
				<fieldset
					aria-label="Icon size"
					style={{
						display: "flex",
						alignItems: "center",
						gap: "var(--ds-space-2)",
						border: 0,
						margin: 0,
						padding: 0,
						minWidth: 0,
					}}
				>
					<Button
						variant="secondary"
						iconOnly
						aria-label="Decrease icon size"
						disabled={sizeIndex === 0}
						onClick={() => setSizeIndex((i) => Math.max(0, i - 1))}
					>
						<ZoomOutIcon />
					</Button>
					<span
						aria-live="polite"
						style={{
							minWidth: "4ch",
							textAlign: "center",
							color: "var(--ds-text-secondary)",
							fontVariantNumeric: "tabular-nums",
						}}
					>
						{iconSize}px
					</span>
					<Button
						variant="secondary"
						iconOnly
						aria-label="Increase icon size"
						disabled={sizeIndex === ICON_SIZES.length - 1}
						onClick={() =>
							setSizeIndex((i) => Math.min(ICON_SIZES.length - 1, i + 1))
						}
					>
						<ZoomInIcon />
					</Button>
				</fieldset>
			</div>
			<p role="status" style={{ margin: 0, color: "var(--ds-text-tertiary)" }}>
				{copied
					? `Copied: ${importLine(copied)}`
					: `${shown.length} of ${ICONS.length} icons. Click one to copy its import.`}
			</p>
			<ul
				style={{
					display: "grid",
					gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
					gap: "var(--ds-space-2)",
					listStyle: "none",
					margin: 0,
					padding: 0,
				}}
			>
				{shown.map(([name, Glyph]) => (
					<li key={name}>
						<button
							type="button"
							className="sb-icon-tile"
							onClick={() => copy(name)}
							aria-label={`Copy import for ${name}`}
						>
							<Glyph width={iconSize} height={iconSize} aria-hidden="true" />
							<span>{name}</span>
						</button>
					</li>
				))}
			</ul>
		</div>
	);
}
