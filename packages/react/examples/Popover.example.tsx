import { MixerHorizontalIcon } from "@radix-ui/react-icons";
import { Button } from "@servicenow/react-components/Button";
import { Field, Input } from "@servicenow/react-components/Input";
import {
	Popover,
	PopoverClose,
	PopoverContent,
	PopoverTrigger,
} from "@servicenow/react-components/Popover";

export default function Example() {
	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button variant="secondary" leadingIcon={<MixerHorizontalIcon />}>
					Filter
				</Button>
			</PopoverTrigger>

			<PopoverContent align="start">
				<div style={{ display: "grid", gap: 12, minWidth: 240 }}>
					<Field label="Assignment group" htmlFor="filter-group">
						<Input id="filter-group" placeholder="Network" />
					</Field>
					<div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
						<PopoverClose asChild>
							<Button variant="secondary" size="sm">
								Cancel
							</Button>
						</PopoverClose>
						<PopoverClose asChild>
							<Button size="sm">Apply</Button>
						</PopoverClose>
					</div>
				</div>
			</PopoverContent>
		</Popover>
	);
}
