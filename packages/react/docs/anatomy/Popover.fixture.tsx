import * as PopoverModule from "../../src/components/Popover";
import type { AnatomyFixture } from "./types";

const {
	Popover,
	PopoverAnchor,
	PopoverClose,
	PopoverContent,
	PopoverFooter,
	PopoverHeader,
	PopoverTrigger,
} = PopoverModule;

export default {
	module: PopoverModule,
	render: () => (
		<Popover open>
			<PopoverAnchor data-anatomy="PopoverAnchor">
				<PopoverTrigger data-anatomy="PopoverTrigger">Filter</PopoverTrigger>
			</PopoverAnchor>
			<PopoverContent data-anatomy="PopoverContent">
				<PopoverHeader data-anatomy="PopoverHeader">
					Filter
					<PopoverClose data-anatomy="PopoverClose">Close</PopoverClose>
				</PopoverHeader>
				Assignment group
				<PopoverFooter data-anatomy="PopoverFooter">Apply</PopoverFooter>
			</PopoverContent>
		</Popover>
	),
} satisfies AnatomyFixture;
