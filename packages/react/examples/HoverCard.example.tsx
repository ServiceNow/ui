import { Avatar } from "@servicenow/react-components/Avatar";
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "@servicenow/react-components/HoverCard";

export default function Example() {
	return (
		<p>
			Assigned to{" "}
			<HoverCard openDelay={200}>
				<HoverCardTrigger asChild>
					<a href="/sys_user.do?sys_id=8f2c">Abel Tuter</a>
				</HoverCardTrigger>

				<HoverCardContent side="top">
					<div style={{ display: "flex", gap: 12, maxWidth: 260 }}>
						<Avatar fallback="AT" />
						<div>
							<strong>Abel Tuter</strong>
							<div>Network — Munich</div>
							<div>abel.tuter@example.com</div>
						</div>
					</div>
				</HoverCardContent>
			</HoverCard>
			.
		</p>
	);
}
