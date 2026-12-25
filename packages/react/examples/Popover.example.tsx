import { Button } from "@servicenow/ui-react/Button";
import { Field, Input } from "@servicenow/ui-react/Input";
import { MixerHorizontalIcon } from "@servicenow/ui-react/icons";
import {
	Popover,
	PopoverClose,
	PopoverContent,
	PopoverFooter,
	PopoverTrigger,
} from "@servicenow/ui-react/Popover";

export default function Example() {
	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button variant="secondary" startIcon={<MixerHorizontalIcon />}>
					Filter
				</Button>
			</PopoverTrigger>

			<PopoverContent align="start">
				<div style={{ minWidth: 240 }}>
					<Field label="Assignment group" htmlFor="filter-group">
						<Input id="filter-group" placeholder="Network" />
					</Field>
				</div>
				<PopoverFooter>
					<PopoverClose asChild>
						<Button variant="secondary" size="sm">
							Cancel
						</Button>
					</PopoverClose>
					<PopoverClose asChild>
						<Button size="sm">Apply</Button>
					</PopoverClose>
				</PopoverFooter>
			</PopoverContent>
		</Popover>
	);
}
