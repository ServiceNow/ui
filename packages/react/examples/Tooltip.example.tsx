import { Button } from "@servicenow/nui-react/Button";
import { InfoCircledIcon } from "@servicenow/nui-react/icons";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@servicenow/nui-react/Tooltip";

export default function Example() {
	return (
		// One provider per app (or per region) sets the shared open/close timing.
		<TooltipProvider delayDuration={300}>
			<div style={{ display: "flex", gap: 12, alignItems: "center" }}>
				<Tooltip>
					<TooltipTrigger asChild>
						<Button variant="bare" iconOnly aria-label="About priority">
							<InfoCircledIcon />
						</Button>
					</TooltipTrigger>
					<TooltipContent>Priority is impact × urgency.</TooltipContent>
				</Tooltip>

				<Tooltip>
					<TooltipTrigger asChild>
						<Button variant="secondary">Reassign</Button>
					</TooltipTrigger>
					<TooltipContent side="bottom" arrow={false}>
						Moves the incident to another group.
					</TooltipContent>
				</Tooltip>
			</div>
		</TooltipProvider>
	);
}
