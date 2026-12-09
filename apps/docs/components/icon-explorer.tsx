"use client";

import * as Icons from "@servicenow/ui-react/icons";
import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock";
import { type ComponentType, type SVGAttributes, useState } from "react";
import { jsxStringAttr } from "@/lib/jsx-snippet";
import { BooleanControl, NumberControl, TextControl } from "./props-explorer";

type IconComponent = ComponentType<
	SVGAttributes<SVGElement> & { color?: string }
>;

const ICONS = Object.entries(Icons as unknown as Record<string, IconComponent>)
	.filter(([name]) => name.endsWith("Icon"))
	.sort(([a], [b]) => a.localeCompare(b));

/** Radix's own defaults, left out of the snippet. */
const DEFAULT_SIZE = 15;
const DEFAULT_COLOR = "currentColor";

/** `magnifying-glass`, `Magnifying Glass` and `MagnifyingGlassIcon` all match. */
const normalize = (text: string) =>
	text.toLowerCase().replace(/[^a-z0-9]/g, "");

type Settings = {
	size: number | undefined;
	color: string;
	ariaHidden: boolean;
	roleImg: boolean;
	ariaLabel: string;
};

/** The props for the current settings, in the order the snippet lists them. */
function iconProps(settings: Settings): Array<[string, string | number]> {
	const props: Array<[string, string | number]> = [];
	if (settings.size !== undefined && settings.size !== DEFAULT_SIZE) {
		props.push(["width", settings.size], ["height", settings.size]);
	}
	if (settings.color && settings.color !== DEFAULT_COLOR) {
		props.push(["color", settings.color]);
	}
	if (settings.ariaHidden) props.push(["aria-hidden", "true"]);
	if (settings.roleImg) props.push(["role", "img"]);
	if (settings.ariaLabel) props.push(["aria-label", settings.ariaLabel]);
	return props;
}

function snippetOf(name: string, settings: Settings): string {
	const attrs = iconProps(settings).map(([prop, value]) =>
		typeof value === "number"
			? `${prop}={${value}}`
			: jsxStringAttr(prop, value),
	);
	const oneLine = `<${[name, ...attrs].join(" ")} />`;
	const jsx =
		oneLine.length <= 72
			? oneLine
			: [`<${name}`, ...attrs.map((a) => `\t${a}`), "/>"].join("\n");
	return `import { ${name} } from "@servicenow/ui-react/icons";\n\n${jsx}`;
}

/**
 * Every icon in `@servicenow/ui-react/icons`, with a search, controls that
 * restyle the whole grid, and the markup for the icon picked from it.
 */
export function IconExplorer() {
	const [query, setQuery] = useState("");
	const [selected, setSelected] = useState<string>();
	const [settings, setSettings] = useState<Settings>({
		size: DEFAULT_SIZE,
		color: "",
		ariaHidden: false,
		roleImg: false,
		ariaLabel: "",
	});
	const set =
		<K extends keyof Settings>(key: K) =>
		(value: Settings[K]) =>
			setSettings((current) => ({ ...current, [key]: value }));

	const needle = normalize(query);
	const shown = needle
		? ICONS.filter(([name]) => normalize(name).includes(needle))
		: ICONS;
	const props = Object.fromEntries(iconProps(settings));

	return (
		<div className="not-prose my-6 overflow-hidden rounded-xl border">
			<div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b bg-fd-card p-4">
				<TextControl
					label="Search"
					value={query}
					onChange={setQuery}
					placeholder="magnifying-glass"
					className="w-56"
				/>
				<NumberControl
					label="size"
					value={settings.size}
					onChange={set("size")}
				/>
				<TextControl
					label="color"
					value={settings.color}
					onChange={set("color")}
					placeholder={DEFAULT_COLOR}
				/>
				<BooleanControl
					label="aria-hidden"
					value={settings.ariaHidden}
					onChange={set("ariaHidden")}
				/>
				<BooleanControl
					label='role="img"'
					value={settings.roleImg}
					onChange={set("roleImg")}
				/>
				<TextControl
					label="aria-label"
					value={settings.ariaLabel}
					onChange={set("ariaLabel")}
				/>
			</div>

			<p
				className="px-4 pt-3 text-xs text-fd-muted-foreground"
				aria-live="polite"
			>
				{shown.length === ICONS.length
					? `${ICONS.length} icons`
					: `${shown.length} of ${ICONS.length} icons`}
			</p>
			{shown.length === 0 ? (
				<p className="px-4 pt-2 pb-6 text-sm text-fd-muted-foreground">
					No icon matches “{query}”.
				</p>
			) : (
				<ul className="grid max-h-[28rem] grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-1 overflow-y-auto p-3">
					{shown.map(([name, Icon]) => (
						<li key={name}>
							<button
								type="button"
								aria-pressed={selected === name}
								aria-label={name}
								onClick={() => setSelected(name)}
								className="flex w-full flex-col items-center gap-2 rounded-lg border border-transparent px-1 py-3 text-fd-foreground transition-colors hover:bg-fd-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring aria-pressed:border-fd-primary aria-pressed:bg-fd-accent"
							>
								<span className="flex min-h-8 items-center justify-center">
									<Icon {...props} />
								</span>
								<span className="w-full truncate text-center text-[11px] text-fd-muted-foreground">
									{name.replace(/Icon$/, "")}
								</span>
							</button>
						</li>
					))}
				</ul>
			)}

			<div className="border-t [&_figure]:my-0 [&_figure]:rounded-none [&_figure]:border-0">
				{selected ? (
					<DynamicCodeBlock lang="tsx" code={snippetOf(selected, settings)} />
				) : (
					<p className="p-4 text-sm text-fd-muted-foreground">
						Select an icon to see its markup.
					</p>
				)}
			</div>
		</div>
	);
}
