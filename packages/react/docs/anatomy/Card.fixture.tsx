import * as CardModule from "../../src/components/Card";
import type { AnatomyFixture } from "./types";

const { Card, CardBody, CardFooter, CardHeader, CardSubtitle, CardTitle } =
	CardModule;

export default {
	module: CardModule,
	render: () => (
		<Card data-anatomy="Card">
			<CardHeader data-anatomy="CardHeader">
				<CardTitle data-anatomy="CardTitle">INC0010023</CardTitle>
				<CardSubtitle data-anatomy="CardSubtitle">
					Opened 3 March by Abel Tuter
				</CardSubtitle>
			</CardHeader>
			<CardBody data-anatomy="CardBody">VPN drops every few minutes.</CardBody>
			<CardFooter data-anatomy="CardFooter">In progress</CardFooter>
		</Card>
	),
} satisfies AnatomyFixture;
