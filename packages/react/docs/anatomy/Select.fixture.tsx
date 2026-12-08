import * as SelectModule from "../../src/components/Select";
import type { AnatomyFixture } from "./types";

const {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectSeparator,
	SelectTrigger,
	SelectValue,
} = SelectModule;

export default {
	module: SelectModule,
	render: () => (
		<Select open value="new">
			<SelectTrigger data-anatomy="SelectTrigger" aria-label="State">
				<SelectValue data-anatomy="SelectValue" />
			</SelectTrigger>
			<SelectContent data-anatomy="SelectContent">
				<SelectGroup data-anatomy="SelectGroup">
					<SelectLabel data-anatomy="SelectLabel">Open</SelectLabel>
					<SelectItem data-anatomy="SelectItem" value="new">
						New
					</SelectItem>
					<SelectItem value="progress">In progress</SelectItem>
				</SelectGroup>
				<SelectSeparator data-anatomy="SelectSeparator" />
				<SelectItem value="closed">Closed</SelectItem>
			</SelectContent>
		</Select>
	),
} satisfies AnatomyFixture;
