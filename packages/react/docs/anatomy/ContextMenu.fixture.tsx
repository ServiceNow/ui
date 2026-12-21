import { fireEvent, screen } from "@testing-library/react";
import * as ContextMenuModule from "../../src/components/ContextMenu";
import type { AnatomyFixture } from "./types";

const {
	ContextMenu,
	ContextMenuCheckboxItem,
	ContextMenuContent,
	ContextMenuGroup,
	ContextMenuItem,
	ContextMenuLabel,
	ContextMenuRadioGroup,
	ContextMenuRadioItem,
	ContextMenuSeparator,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
	ContextMenuTrigger,
} = ContextMenuModule;

export default {
	module: ContextMenuModule,
	render: () => (
		<ContextMenu>
			<ContextMenuTrigger data-anatomy="ContextMenuTrigger">
				Right-click this row
			</ContextMenuTrigger>
			<ContextMenuContent data-anatomy="ContextMenuContent">
				<ContextMenuGroup data-anatomy="ContextMenuGroup">
					<ContextMenuItem data-anatomy="ContextMenuItem" shortcut="⌘S">
						Save
					</ContextMenuItem>
					<ContextMenuItem>Duplicate</ContextMenuItem>
				</ContextMenuGroup>
				<ContextMenuSeparator data-anatomy="ContextMenuSeparator" />
				<ContextMenuCheckboxItem data-anatomy="ContextMenuCheckboxItem" checked>
					Show closed
				</ContextMenuCheckboxItem>
				<ContextMenuSeparator />
				<ContextMenuLabel data-anatomy="ContextMenuLabel">
					Row density
				</ContextMenuLabel>
				<ContextMenuRadioGroup
					data-anatomy="ContextMenuRadioGroup"
					value="compact"
				>
					<ContextMenuRadioItem
						data-anatomy="ContextMenuRadioItem"
						value="compact"
					>
						Compact
					</ContextMenuRadioItem>
					<ContextMenuRadioItem value="comfortable">
						Comfortable
					</ContextMenuRadioItem>
				</ContextMenuRadioGroup>
				<ContextMenuSeparator />
				<ContextMenuSub open>
					<ContextMenuSubTrigger data-anatomy="ContextMenuSubTrigger">
						Assign to
					</ContextMenuSubTrigger>
					<ContextMenuSubContent data-anatomy="ContextMenuSubContent">
						<ContextMenuItem>Network</ContextMenuItem>
					</ContextMenuSubContent>
				</ContextMenuSub>
			</ContextMenuContent>
		</ContextMenu>
	),
	open: () => fireEvent.contextMenu(screen.getByText("Right-click this row")),
} satisfies AnatomyFixture;
