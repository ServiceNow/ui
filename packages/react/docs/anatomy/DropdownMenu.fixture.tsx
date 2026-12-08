import * as DropdownMenuModule from "../../src/components/DropdownMenu";
import type { AnatomyFixture } from "./types";

const {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} = DropdownMenuModule;

export default {
	module: DropdownMenuModule,
	render: () => (
		<DropdownMenu open>
			<DropdownMenuTrigger data-anatomy="DropdownMenuTrigger">
				Actions
			</DropdownMenuTrigger>
			<DropdownMenuContent data-anatomy="DropdownMenuContent">
				<DropdownMenuGroup data-anatomy="DropdownMenuGroup">
					<DropdownMenuItem data-anatomy="DropdownMenuItem" shortcut="⌘S">
						Save
					</DropdownMenuItem>
					<DropdownMenuItem>Duplicate</DropdownMenuItem>
				</DropdownMenuGroup>
				<DropdownMenuSeparator data-anatomy="DropdownMenuSeparator" />
				<DropdownMenuCheckboxItem
					data-anatomy="DropdownMenuCheckboxItem"
					checked
				>
					Show closed
				</DropdownMenuCheckboxItem>
				<DropdownMenuSeparator />
				<DropdownMenuLabel data-anatomy="DropdownMenuLabel">
					Row density
				</DropdownMenuLabel>
				<DropdownMenuRadioGroup
					data-anatomy="DropdownMenuRadioGroup"
					value="compact"
				>
					<DropdownMenuRadioItem
						data-anatomy="DropdownMenuRadioItem"
						value="compact"
					>
						Compact
					</DropdownMenuRadioItem>
					<DropdownMenuRadioItem value="comfortable">
						Comfortable
					</DropdownMenuRadioItem>
				</DropdownMenuRadioGroup>
				<DropdownMenuSeparator />
				<DropdownMenuSub open>
					<DropdownMenuSubTrigger data-anatomy="DropdownMenuSubTrigger">
						Assign to
					</DropdownMenuSubTrigger>
					<DropdownMenuSubContent data-anatomy="DropdownMenuSubContent">
						<DropdownMenuItem>Network</DropdownMenuItem>
					</DropdownMenuSubContent>
				</DropdownMenuSub>
			</DropdownMenuContent>
		</DropdownMenu>
	),
} satisfies AnatomyFixture;
