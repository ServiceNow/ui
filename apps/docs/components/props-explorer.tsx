"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import * as Icons from "@servicenow/ui-react/icons";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@servicenow/ui-react/Popover";
import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock";
import { type ComponentType, type ReactNode, useId, useState } from "react";
import { renderInlineMarkdown } from "@/lib/inline-markdown";
import { jsxStringAttr, jsxText } from "@/lib/jsx-snippet";
import { ToolbarSelect } from "./playground/toolbar-select";
import { PreviewFrame } from "./preview-frame";

type Value = string | number | boolean | undefined;

/**
 * One control, as written by `scripts/sync-docs.mjs`: the component's own
 * props come from `<Component>.controls.generated.json`, the rest from the
 * page's `<!-- PROPS-EXPLORER … -->` marker. `default` is the component's own
 * default, left out of the snippet; `initial` is a starting value the page
 * chose, which the snippet shows. A `required` prop is never left out, so an
 * emptied required text field stays as `""`.
 */
export type ExplorerControl = {
	name: string;
	initial?: Value;
	required?: boolean;
	/** The prop's JSDoc summary, shown as a tooltip on its control. */
	description?: string;
	/** Set from `rules` while the current values bar the prop. */
	disabled?: boolean;
} & (
	| {
			control: "select";
			options: string[] | number[];
			default?: string | number;
	  }
	| { control: "boolean"; default?: boolean }
	| { control: "text"; default?: string }
	| { control: "number"; default?: number }
	| { control: "node" }
);

/**
 * One variant of a union props type: while every prop in `when` has that
 * value, the props in `excludes` are disabled and left out, and those in
 * `requires` are never left out.
 */
export type ExplorerRule = {
	when: Record<string, string | number | boolean>;
	excludes?: string[];
	requires?: string[];
};

export type ExplorerSpec = {
	component: string;
	importPath: string;
	/** The starting label, edited with the `children` text field. */
	children?: string;
	/** While the boolean `when` is on, `children` is an icon, from `initial`. */
	iconChildren?: { when: string; initial: string };
	/** A box around the component, for one that fills its container. */
	frame?: { width?: string; height?: string };
	props: ExplorerControl[];
	rules?: ExplorerRule[];
};

type Values = Record<string, Value>;

const ICON_NAMES = Object.keys(Icons)
	.filter((name) => name.endsWith("Icon"))
	.sort();

/** A `node` prop gets the icon search only when its name says it's an icon. */
const isIconProp = (c: ExplorerControl) =>
	c.control === "node" && /Icon$/.test(c.name);

/** Where the icon picked for `iconChildren` is kept, apart from the text. */
const ICON_CHILD = "children:icon";

function initialValues(spec: ExplorerSpec): Values {
	const values: Values = { children: spec.children ?? "" };
	if (spec.iconChildren) values[ICON_CHILD] = spec.iconChildren.initial;
	// A prop only a rule requires starts empty, and gets its starting value
	// once that rule applies.
	const ruled = new Set((spec.rules ?? []).flatMap((r) => r.requires ?? []));
	for (const c of spec.props) {
		if (c.control === "node" || ruled.has(c.name)) values[c.name] = "";
		else
			values[c.name] =
				c.initial ?? c.default ?? (c.control === "boolean" ? false : "");
	}
	return seedRequired(spec, undefined, values);
}

function iconElement(name: unknown): ReactNode {
	if (typeof name !== "string" || !ICON_NAMES.includes(name)) return undefined;
	const Icon = (Icons as unknown as Record<string, ComponentType>)[name];
	return <Icon />;
}

/** A control's value as the rules see it: an unset boolean is `false`. */
const ruleValue = (c: ExplorerControl | undefined, value: Value) =>
	c?.control === "boolean" ? value === true : value;

/**
 * The controls as the current values allow them: a prop barred by a matching
 * rule is `disabled`, and one a matching rule requires is `required`.
 */
const matches = (spec: ExplorerSpec, rule: ExplorerRule, values: Values) =>
	Object.entries(rule.when).every(
		([name, expected]) =>
			ruleValue(
				spec.props.find((c) => c.name === name),
				values[name],
			) === expected,
	);

/**
 * Fills in a rule's required props when it starts to apply, and clears them
 * when it stops. While a rule starts to apply, each empty prop it requires
 * gets its starting value, so turning on `iconOnly` names the button. When it
 * stops, a prop still at that value is emptied, so the label button doesn't
 * keep an `aria-label` that hides its text. A value the reader typed stays.
 */
function seedRequired(
	spec: ExplorerSpec,
	// Undefined at the start, when no rule applied before.
	previous: Values | undefined,
	values: Values,
): Values {
	const next = { ...values };
	for (const rule of spec.rules ?? []) {
		const now = matches(spec, rule, values);
		const before = previous !== undefined && matches(spec, rule, previous);
		if (now === before) continue;
		for (const name of rule.requires ?? []) {
			const initial = spec.props.find((c) => c.name === name)?.initial;
			if (initial === undefined) continue;
			if (now && (next[name] ?? "") === "") next[name] = initial;
			else if (!now && next[name] === initial) next[name] = "";
		}
	}
	return next;
}

function applyRules(spec: ExplorerSpec, values: Values): ExplorerSpec {
	const matching = (spec.rules ?? []).filter((rule) =>
		matches(spec, rule, values),
	);
	const excluded = new Set(matching.flatMap((r) => r.excludes ?? []));
	const required = new Set(matching.flatMap((r) => r.requires ?? []));
	return {
		...spec,
		props: spec.props.map((c) =>
			excluded.has(c.name)
				? { ...c, disabled: true }
				: required.has(c.name)
					? { ...c, required: true }
					: c,
		),
	};
}

/** Whether `children` is an icon rather than text, even if none is picked yet. */
function iconChildMode(spec: ExplorerSpec, values: Values): boolean {
	return !!spec.iconChildren && values[spec.iconChildren.when] === true;
}

/** The icon `children` currently is, when `iconChildren` is on. */
function iconChild(spec: ExplorerSpec, values: Values): string | undefined {
	if (!iconChildMode(spec, values)) return undefined;
	const name = values[ICON_CHILD];
	return typeof name === "string" && ICON_NAMES.includes(name)
		? name
		: undefined;
}

/** Whether an empty value can be left out: only when the prop is optional. */
const omitWhenEmpty = (c: ExplorerControl, value: Value) =>
	(value === "" && !c.required) || value === undefined;

/** A required number can't be left out, so an emptied one counts as 0. */
const filled = (c: ExplorerControl, value: Value): Value =>
	c.required && c.control === "number" && value === undefined ? 0 : value;

/** Props to render with: icons resolved, empty optional values left out. */
function renderProps(spec: ExplorerSpec, values: Values) {
	const props: Record<string, unknown> = {};
	for (const c of spec.props) {
		if (c.disabled) continue;
		const value = filled(c, values[c.name]);
		if (c.control === "node") {
			const icon = iconElement(value);
			if (icon) props[c.name] = icon;
		} else if (!omitWhenEmpty(c, value)) {
			props[c.name] = value;
		}
	}
	return props;
}

/** The JSX a reader would write for the current values. */
function snippetOf(spec: ExplorerSpec, values: Values): string {
	const attrs: string[] = [];
	const icons = new Set<string>();
	for (const c of spec.props) {
		if (c.disabled) continue;
		const value = filled(c, values[c.name]);
		if (c.control === "node") {
			if (typeof value === "string" && ICON_NAMES.includes(value)) {
				icons.add(value);
				attrs.push(`${c.name}={<${value} />}`);
			}
			continue;
		}
		if (omitWhenEmpty(c, value)) continue;
		if ("default" in c && value === c.default) continue;
		if (value === true) attrs.push(c.name);
		else if (typeof value === "string")
			attrs.push(jsxStringAttr(c.name, value));
		else attrs.push(`${c.name}={${value}}`);
	}

	const icon = iconChild(spec, values);
	if (icon) icons.add(icon);
	// In icon mode an empty or unresolved icon renders no children, never the
	// hidden text label.
	const iconMode = iconChildMode(spec, values);
	const children = iconMode
		? icon
			? `<${icon} />`
			: ""
		: String(values.children ?? "");
	const text = iconMode ? children : jsxText(children);
	const open = [spec.component, ...attrs].join(" ");
	const oneLine = children
		? `<${open}>${text}</${spec.component}>`
		: `<${open} />`;
	// Props one per line once there are several, or the line gets long.
	const jsx =
		attrs.length <= 2 && oneLine.length <= 72
			? oneLine
			: attrs.length === 0
				? `<${spec.component}>\n\t${text}\n</${spec.component}>`
				: [
						`<${spec.component}`,
						...attrs.map((a) => `\t${a}`),
						children ? `>\n\t${text}\n</${spec.component}>` : "/>",
					].join("\n");

	const imports = [
		`import { ${spec.component} } from "${spec.importPath}";`,
		...(icons.size
			? [
					`import { ${[...icons].sort().join(", ")} } from "@servicenow/ui-react/icons";`,
				]
			: []),
	];
	return `${imports.join("\n")}\n\n${jsx}`;
}

const FIELD =
	"h-8 rounded-lg border bg-fd-secondary/50 px-2.5 text-sm text-fd-secondary-foreground outline-none focus-visible:ring-2 focus-visible:ring-fd-ring disabled:opacity-50";

/** A prop's name and its JSDoc summary, shown in the popover. */
function PropDoc({ c }: { c: ExplorerControl }) {
	return (
		<>
			<code className="font-mono font-medium">{c.name}</code>
			<p className="mt-1">
				{c.description ? renderInlineMarkdown(c.description) : null}
			</p>
		</>
	);
}

/**
 * Adds an info button before a control that opens the prop's JSDoc summary in
 * a popover.
 */
function hint(c: ExplorerControl, control: ReactNode): ReactNode {
	if (!c.description) return control;
	return (
		<span key={c.name} className="inline-flex items-center gap-1">
			<Popover>
				<PopoverTrigger asChild>
					<button
						type="button"
						aria-label={`About ${c.name}`}
						className="inline-flex size-5 items-center justify-center rounded-full text-fd-muted-foreground outline-none hover:text-fd-foreground focus-visible:ring-2 focus-visible:ring-fd-ring"
					>
						<Icons.InfoCircledIcon aria-hidden="true" />
					</button>
				</PopoverTrigger>
				<PopoverContent side="top" className="max-w-xs text-sm">
					<PropDoc c={c} />
				</PopoverContent>
			</Popover>
			{control}
		</span>
	);
}

/** A control's label, marked when the current values require the prop. */
function ControlLabel({
	htmlFor,
	label,
	required,
}: {
	htmlFor: string;
	label: string;
	required?: boolean;
}) {
	return (
		<label htmlFor={htmlFor} className="text-sm text-fd-muted-foreground">
			{label}
			{required && <span aria-hidden="true"> *</span>}
		</label>
	);
}

export function TextControl({
	label,
	value,
	onChange,
	placeholder,
	className = "w-36",
	disabled,
	required,
}: {
	label: string;
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	className?: string;
	disabled?: boolean;
	required?: boolean;
}) {
	const id = useId();
	return (
		<div className="flex items-center gap-2">
			<ControlLabel htmlFor={id} label={label} required={required} />
			<input
				id={id}
				type="text"
				disabled={disabled}
				required={required}
				value={value}
				onChange={(event) => onChange(event.target.value)}
				placeholder={placeholder}
				className={`${FIELD} ${className}`}
			/>
		</div>
	);
}

export function NumberControl({
	label,
	value,
	onChange,
	disabled,
	required,
}: {
	label: string;
	value: number | undefined;
	onChange: (value: number | undefined) => void;
	disabled?: boolean;
	required?: boolean;
}) {
	const id = useId();
	return (
		<div className="flex items-center gap-2">
			<ControlLabel htmlFor={id} label={label} required={required} />
			<input
				id={id}
				type="number"
				disabled={disabled}
				required={required}
				value={value ?? ""}
				onChange={(event) =>
					onChange(
						event.target.value === "" ? undefined : event.target.valueAsNumber,
					)
				}
				className={`${FIELD} w-24`}
			/>
		</div>
	);
}

export function BooleanControl({
	label,
	value,
	onChange,
	disabled,
}: {
	label: string;
	value: boolean;
	onChange: (value: boolean) => void;
	disabled?: boolean;
}) {
	const id = useId();
	return (
		<div className="flex h-8 items-center gap-2">
			<input
				id={id}
				type="checkbox"
				disabled={disabled}
				checked={value}
				onChange={(event) => onChange(event.target.checked)}
				className="size-4 accent-fd-primary disabled:opacity-50"
			/>
			<label htmlFor={id} className="text-sm text-fd-muted-foreground">
				{label}
			</label>
		</div>
	);
}

/** Searches every icon in `@servicenow/ui-react/icons`; empty means none. */
function IconControl({
	label,
	value,
	onChange,
	disabled,
	required,
}: {
	label: string;
	value: string;
	onChange: (value: string) => void;
	disabled?: boolean;
	required?: boolean;
}) {
	const id = useId();
	return (
		<Autocomplete.Root
			disabled={disabled}
			items={ICON_NAMES}
			value={value}
			onValueChange={onChange}
			limit={50}
		>
			<div className="flex items-center gap-2">
				<ControlLabel htmlFor={id} label={label} required={required} />
				<Autocomplete.Input
					id={id}
					required={required}
					placeholder="None"
					className={`${FIELD} w-44`}
				/>
			</div>
			<Autocomplete.Portal>
				<Autocomplete.Positioner className="z-50 outline-none" sideOffset={6}>
					<Autocomplete.Popup className="max-h-[min(var(--available-height),20rem)] w-[var(--anchor-width)] overflow-y-auto rounded-xl border bg-fd-popover p-1 text-sm text-fd-popover-foreground shadow-lg outline-none">
						<Autocomplete.Empty className="px-2 py-1.5 text-fd-muted-foreground empty:hidden">
							No matching icon.
						</Autocomplete.Empty>
						<Autocomplete.List>
							{(name: string) => (
								<Autocomplete.Item
									key={name}
									value={name}
									className="flex cursor-default items-center gap-2 rounded-lg p-1.5 ps-2 outline-none select-none data-[highlighted]:bg-fd-accent data-[highlighted]:text-fd-accent-foreground"
								>
									<span aria-hidden="true">{iconElement(name)}</span>
									{name}
								</Autocomplete.Item>
							)}
						</Autocomplete.List>
					</Autocomplete.Popup>
				</Autocomplete.Positioner>
			</Autocomplete.Portal>
		</Autocomplete.Root>
	);
}

/**
 * A live preview with one control per simple prop, and the JSX for the
 * current values. `component` is the component the spec describes.
 */
export function PropsExplorer({
	spec,
	component,
}: {
	spec: ExplorerSpec;
	// `never` accepts any component, required props included; the spec says
	// which props it gets.
	component: ComponentType<never>;
}) {
	const Rendered = component as ComponentType<Record<string, unknown>>;
	const [values, setValues] = useState(() => initialValues(spec));
	const set = (name: string) => (value: Value) =>
		setValues((current) =>
			seedRequired(spec, current, { ...current, [name]: value }),
		);

	const allowed = applyRules(spec, values);
	const shown = {
		...allowed,
		props: allowed.props.filter((c) => c.control !== "node" || isIconProp(c)),
	};
	const controls = shown.props;
	const icon = iconChild(spec, values);
	const children = String(values.children ?? "");
	const iconMode = iconChildMode(spec, values);

	return (
		<div className="not-prose my-6 overflow-hidden rounded-xl border">
			<PreviewFrame>
				<div className="flex items-center justify-center" style={spec.frame}>
					{/* Remounted on every change, so `defaultChecked` and other
					    uncontrolled starting values take effect. */}
					<Rendered
						key={JSON.stringify(values)}
						{...renderProps(shown, values)}
					>
						{iconMode
							? icon
								? iconElement(icon)
								: undefined
							: children || undefined}
					</Rendered>
				</div>
			</PreviewFrame>
			<div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t bg-fd-card p-4">
				{iconMode ? (
					<IconControl
						label="children"
						value={String(values[ICON_CHILD] ?? "")}
						onChange={set(ICON_CHILD)}
						required
					/>
				) : (
					spec.children !== undefined && (
						<TextControl
							label="children"
							value={children}
							onChange={set("children")}
						/>
					)
				)}
				{controls.map((c) =>
					hint(
						c,
						((): ReactNode => {
							const value = values[c.name];
							switch (c.control) {
								case "select":
									return (
										<ToolbarSelect
											key={c.name}
											label={c.name}
											disabled={c.disabled}
											value={String(value)}
											// Number options round-trip through their string label.
											onChange={(next) =>
												set(c.name)(
													(c.options as (string | number)[]).find(
														(o) => String(o) === next,
													),
												)
											}
											groups={[
												{
													options: c.options.map((o) => ({
														value: String(o),
														label: String(o),
													})),
												},
											]}
										/>
									);
								case "boolean":
									return (
										<BooleanControl
											key={c.name}
											label={c.name}
											disabled={c.disabled}
											value={value === true}
											onChange={set(c.name)}
										/>
									);
								case "number":
									return (
										<NumberControl
											key={c.name}
											label={c.name}
											disabled={c.disabled}
											required={c.required}
											value={typeof value === "number" ? value : undefined}
											onChange={set(c.name)}
										/>
									);
								case "text":
									return (
										<TextControl
											key={c.name}
											label={c.name}
											disabled={c.disabled}
											required={c.required}
											value={String(value ?? "")}
											onChange={set(c.name)}
										/>
									);
								default:
									return (
										<IconControl
											key={c.name}
											label={c.name}
											disabled={c.disabled}
											required={c.required}
											value={String(value ?? "")}
											onChange={set(c.name)}
										/>
									);
							}
						})(),
					),
				)}
			</div>
			<div className="border-t [&_figure]:my-0 [&_figure]:rounded-none [&_figure]:border-0">
				<DynamicCodeBlock lang="tsx" code={snippetOf(shown, values)} />
			</div>
		</div>
	);
}
