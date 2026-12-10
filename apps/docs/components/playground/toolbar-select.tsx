"use client";

import { Select } from "@base-ui/react/select";
import { Check, ChevronsUpDown } from "@/components/icons";

export type SelectGroup = {
	label?: string;
	options: { value: string; label: string }[];
};

/** A labelled dropdown styled like the version picker. */
export function ToolbarSelect({
	label,
	value,
	onChange,
	groups,
	disabled,
}: {
	label: string;
	value: string;
	onChange: (value: string) => void;
	groups: SelectGroup[];
	disabled?: boolean;
}) {
	const items = groups.flatMap((group) => group.options);

	return (
		<Select.Root
			disabled={disabled}
			value={value}
			items={items}
			onValueChange={(next) => next !== null && onChange(next)}
		>
			<div className="flex items-center gap-2">
				<Select.Label className="text-sm text-fd-muted-foreground">
					{label}
				</Select.Label>
				<Select.Trigger className="flex h-8 min-w-32 items-center justify-between gap-2 rounded-lg border bg-fd-secondary/50 ps-2.5 pe-2 text-sm font-medium text-fd-secondary-foreground transition-colors hover:bg-fd-accent data-[disabled]:opacity-50 data-[disabled]:hover:bg-fd-secondary/50 data-[popup-open]:bg-fd-accent data-[popup-open]:text-fd-accent-foreground">
					<Select.Value />
					<Select.Icon className="text-fd-muted-foreground">
						<ChevronsUpDown />
					</Select.Icon>
				</Select.Trigger>
			</div>
			<Select.Portal>
				<Select.Positioner
					className="z-50 outline-none"
					sideOffset={6}
					align="start"
					alignItemWithTrigger={false}
				>
					<Select.Popup className="max-h-[min(var(--available-height),28rem)] min-w-[var(--anchor-width)] overflow-y-auto rounded-xl border bg-fd-popover p-1 text-sm text-fd-popover-foreground shadow-lg outline-none data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 transition-opacity duration-100">
						<Select.List>
							{groups.map((group, i) => (
								<Select.Group
									key={group.label ?? i}
									className="not-first:mt-1 not-first:border-t not-first:pt-1"
								>
									{group.label && (
										<Select.GroupLabel className="px-2 pt-1.5 pb-1 text-xs font-medium text-fd-muted-foreground">
											{group.label}
										</Select.GroupLabel>
									)}
									{group.options.map((option) => (
										<Select.Item
											key={option.value}
											value={option.value}
											className="flex cursor-default items-center gap-6 rounded-lg p-1.5 ps-2 outline-none select-none data-[highlighted]:bg-fd-accent data-[highlighted]:text-fd-accent-foreground"
										>
											<Select.ItemText>{option.label}</Select.ItemText>
											<Select.ItemIndicator className="ms-auto text-fd-primary">
												<Check />
											</Select.ItemIndicator>
										</Select.Item>
									))}
								</Select.Group>
							))}
						</Select.List>
					</Select.Popup>
				</Select.Positioner>
			</Select.Portal>
		</Select.Root>
	);
}
