import * as AccordionModule from "../../src/components/Accordion";
import type { AnatomyFixture } from "./types";

const { Accordion, AccordionContent, AccordionItem, AccordionTrigger } =
	AccordionModule;

export default {
	module: AccordionModule,
	render: () => (
		<Accordion data-anatomy="Accordion" type="single" value="details">
			<AccordionItem data-anatomy="AccordionItem" value="details">
				<AccordionTrigger data-anatomy="AccordionTrigger">
					Details
				</AccordionTrigger>
				<AccordionContent data-anatomy="AccordionContent">
					VPN drops every few minutes.
				</AccordionContent>
			</AccordionItem>
			<AccordionItem value="notes">
				<AccordionTrigger>Work notes</AccordionTrigger>
				<AccordionContent>
					Escalated after the second callback.
				</AccordionContent>
			</AccordionItem>
			<AccordionItem value="related">
				<AccordionTrigger>Related records</AccordionTrigger>
				<AccordionContent>Nothing related.</AccordionContent>
			</AccordionItem>
		</Accordion>
	),
} satisfies AnatomyFixture;
