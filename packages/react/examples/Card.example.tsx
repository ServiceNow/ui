import { Badge } from "@servicenow/ui-react/Badge";
import { Button } from "@servicenow/ui-react/Button";
import {
	Card,
	CardBody,
	CardFooter,
	CardHeader,
	CardSubtitle,
	CardTitle,
} from "@servicenow/ui-react/Card";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 640 }}>
			<Card>
				{/* The header is a row: wrap title and subtitle to put a badge at the end. */}
				<CardHeader>
					<div>
						<CardTitle>INC0010023</CardTitle>
						<CardSubtitle>Opened 3 March by Abel Tuter</CardSubtitle>
					</div>
					<Badge tone="negative" dot>
						P1
					</Badge>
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
					<p>A card needs no header or footer. The body alone is fine.</p>
				</CardBody>
			</Card>
		</div>
	);
}
