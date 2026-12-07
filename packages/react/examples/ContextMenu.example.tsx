import { Button } from "@servicenow/ui-react/Button";
import {
	ContextMenu,
	ContextMenuCheckboxItem,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuLabel,
	ContextMenuSeparator,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
	ContextMenuTrigger,
} from "@servicenow/ui-react/ContextMenu";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "@servicenow/ui-react/DropdownMenu";
import { DotsHorizontalIcon } from "@servicenow/ui-react/icons";
import { useState } from "react";

export default function Example() {
	const [watching, setWatching] = useState(true);
	const onWatchingChange = (checked: boolean | "indeterminate") =>
		setWatching(checked === true);

	return (
		<ContextMenu>
			<ContextMenuTrigger asChild>
				<div
					// Focusable, so a keyboard's context-menu key can open it too.
					// biome-ignore lint/a11y/noNoninteractiveTabindex: ContextMenu.md recommends tabIndex={0} on a non-interactive trigger.
					tabIndex={0}
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 12,
						padding: "12px 12px 12px 24px",
						border: "1px dashed var(--ds-border-default)",
						borderRadius: 12,
					}}
				>
					Right-click this row
					{/* Not everyone finds a context menu, so offer the same actions here. */}
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="bare" iconOnly aria-label="Record actions">
								<DotsHorizontalIcon />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							<DropdownMenuLabel>INC0010023</DropdownMenuLabel>
							<DropdownMenuItem shortcut="⌘O">Open record</DropdownMenuItem>
							<DropdownMenuItem shortcut="⌘C">Copy sys_id</DropdownMenuItem>
							<DropdownMenuSub>
								<DropdownMenuSubTrigger>Assign to</DropdownMenuSubTrigger>
								<DropdownMenuSubContent>
									<DropdownMenuItem>Network</DropdownMenuItem>
									<DropdownMenuItem>Service Desk</DropdownMenuItem>
								</DropdownMenuSubContent>
							</DropdownMenuSub>
							<DropdownMenuSeparator />
							<DropdownMenuCheckboxItem
								checked={watching}
								onCheckedChange={onWatchingChange}
							>
								Watch record
							</DropdownMenuCheckboxItem>
							<DropdownMenuSeparator />
							<DropdownMenuItem variant="negative">Delete</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</ContextMenuTrigger>

			<ContextMenuContent>
				<ContextMenuLabel>INC0010023</ContextMenuLabel>
				<ContextMenuItem shortcut="⌘O">Open record</ContextMenuItem>
				<ContextMenuItem shortcut="⌘C">Copy sys_id</ContextMenuItem>

				<ContextMenuSub>
					<ContextMenuSubTrigger>Assign to</ContextMenuSubTrigger>
					<ContextMenuSubContent>
						<ContextMenuItem>Network</ContextMenuItem>
						<ContextMenuItem>Service Desk</ContextMenuItem>
					</ContextMenuSubContent>
				</ContextMenuSub>

				<ContextMenuSeparator />
				<ContextMenuCheckboxItem
					checked={watching}
					onCheckedChange={onWatchingChange}
				>
					Watch record
				</ContextMenuCheckboxItem>
				<ContextMenuSeparator />
				<ContextMenuItem variant="negative">Delete</ContextMenuItem>
			</ContextMenuContent>
		</ContextMenu>
	);
}
