import type { ComponentType, SVGProps } from "react";
import { useMemo, useState } from "react";
import { Field, Input } from "../components/Input";
import * as IconSet from "../icons";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

const ICONS = Object.entries(IconSet as unknown as Record<string, Icon>)
	.filter(([name]) => name.endsWith("Icon"))
	.sort(([a], [b]) => a.localeCompare(b));

const importLine = (name: string) =>
	`import { ${name} } from "@servicenow/nui-react/icons";`;

/** Searchable grid of every icon; a click copies its import line. */
export function IconGallery() {
	const [query, setQuery] = useState("");
	const [copied, setCopied] = useState<string | null>(null);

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
			<div style={{ maxWidth: 320 }}>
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
							<Glyph width={20} height={20} aria-hidden="true" />
							<span>{name}</span>
						</button>
					</li>
				))}
			</ul>
		</div>
	);
}
