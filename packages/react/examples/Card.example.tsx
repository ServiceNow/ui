import { Badge } from "@servicenow/react-components/Badge";
import { Button } from "@servicenow/react-components/Button";
import {
	Card,
	CardBody,
	CardFooter,
	CardHeader,
	CardSubtitle,
	CardTitle,
} from "@servicenow/react-components/Card";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 640 }}>
			<Card>
				<CardHeader>
					<CardTitle>INC0010023</CardTitle>
					<CardSubtitle>Opened 3 March by Abel Tuter</CardSubtitle>
				</CardHeader>
				<CardBody>
					<p>VPN drops every few minutes from the Munich office.</p>
				</CardBody>
				<CardFooter>
					<Badge tone="caution" dot>
						In progress
					</Badge>
					<Button size="sm" variant="secondary">
						Open
					</Button>
				</CardFooter>
			</Card>

			{/* `raised` floats the card above a busy background. */}
			<Card raised>
				<CardBody>
					<p>A card needs no header or footer — the body alone is fine.</p>
				</CardBody>
			</Card>
		</div>
	);
}
