import type { Meta, StoryObj } from "@storybook/react";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "./Accordion";

const meta = {
	title: "Components/Primitives/Accordion",
	parameters: { layout: "padded" },
} satisfies Meta<typeof Accordion>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

/* ─────────────────────────────────────────────────────────────────────────
 * SingleExpand — type="single" + collapsible: only one item open at a time,
 * and the open item can be collapsed by clicking it again
 * ───────────────────────────────────────────────────────────────────────── */

export const SingleExpand: Story = {
	render: () => (
		<Accordion type="single" collapsible defaultValue="item-1">
			<AccordionItem value="item-1">
				<AccordionTrigger>What is ServiceNow?</AccordionTrigger>
				<AccordionContent>
					A cloud platform for digitizing and automating business workflows.
				</AccordionContent>
			</AccordionItem>
			<AccordionItem value="item-2">
				<AccordionTrigger>Is it accessible?</AccordionTrigger>
				<AccordionContent>
					Yes. Components follow WAI-ARIA authoring practices out of the box.
				</AccordionContent>
			</AccordionItem>
			<AccordionItem value="item-3">
				<AccordionTrigger>Can I customize the styling?</AccordionTrigger>
				<AccordionContent>
					Yes. Every part accepts a `className` that merges with the default
					styles.
				</AccordionContent>
			</AccordionItem>
		</Accordion>
	),
};

makeLiveEditStory(SingleExpand, {
	availableImports,
	code: `
import React from "react";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@servicenow/react-components";

export default function Story() {
  return (
    <Accordion type="single" collapsible defaultValue="item-1">
      <AccordionItem value="item-1">
        <AccordionTrigger>What is ServiceNow?</AccordionTrigger>
        <AccordionContent>
          A cloud platform for digitizing and automating business
          workflows.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>Is it accessible?</AccordionTrigger>
        <AccordionContent>
          Yes. Components follow WAI-ARIA authoring practices out of the
          box.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-3">
        <AccordionTrigger>Can I customize the styling?</AccordionTrigger>
        <AccordionContent>
          Yes. Every part accepts a \`className\` that merges with the
          default styles.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * MultipleExpand — type="multiple": any number of items can be open at once
 * ───────────────────────────────────────────────────────────────────────── */

export const MultipleExpand: Story = {
	render: () => (
		<Accordion type="multiple" defaultValue={["item-1", "item-2"]}>
			<AccordionItem value="item-1">
				<AccordionTrigger>Getting started</AccordionTrigger>
				<AccordionContent>
					Install the package and import the components you need.
				</AccordionContent>
			</AccordionItem>
			<AccordionItem value="item-2">
				<AccordionTrigger>Theming</AccordionTrigger>
				<AccordionContent>
					Override the `ds-*` CSS custom properties to match your brand.
				</AccordionContent>
			</AccordionItem>
			<AccordionItem value="item-3">
				<AccordionTrigger>Support</AccordionTrigger>
				<AccordionContent>
					File an issue in the component library repository.
				</AccordionContent>
			</AccordionItem>
		</Accordion>
	),
};

makeLiveEditStory(MultipleExpand, {
	availableImports,
	code: `
import React from "react";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@servicenow/react-components";

export default function Story() {
  return (
    <Accordion type="multiple" defaultValue={["item-1", "item-2"]}>
      <AccordionItem value="item-1">
        <AccordionTrigger>Getting started</AccordionTrigger>
        <AccordionContent>
          Install the package and import the components you need.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>Theming</AccordionTrigger>
        <AccordionContent>
          Override the \`ds-*\` CSS custom properties to match your brand.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-3">
        <AccordionTrigger>Support</AccordionTrigger>
        <AccordionContent>
          File an issue in the component library repository.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
`.trim(),
});
