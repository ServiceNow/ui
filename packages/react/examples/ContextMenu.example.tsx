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
} from "@servicenow/react-components/ContextMenu";

export default function Example() {
	return (
		<ContextMenu>
			<ContextMenuTrigger asChild>
				<div
					style={{
						padding: 24,
						border: "1px dashed var(--ds-color-border, #ccc)",
						borderRadius: 6,
					}}
				>
					Right-click this row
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
				<ContextMenuCheckboxItem checked>Watch record</ContextMenuCheckboxItem>
				<ContextMenuSeparator />
				<ContextMenuItem variant="negative">Delete</ContextMenuItem>
			</ContextMenuContent>
		</ContextMenu>
	);
}
