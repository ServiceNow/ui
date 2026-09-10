import type { Meta, StoryObj } from "@storybook/react";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Button } from "./Button";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "./Tooltip";

const meta = {
	title: "Components/Primitives/Tooltip",
	parameters: { layout: "centered" },
} satisfies Meta<typeof Tooltip>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

/* ─────────────────────────────────────────────────────────────────────────
 * Default — basic hover tooltip
 * ───────────────────────────────────────────────────────────────────────── */

export const Default: Story = {
	render: () => (
		<TooltipProvider>
			<Tooltip>
				<TooltipTrigger asChild>
					<Button variant="secondary">Hover me</Button>
				</TooltipTrigger>
				<TooltipContent>Helpful tooltip text</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	),
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { Button, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@servicenow/react-components";

export default function Story() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="secondary">Hover me</Button>
        </TooltipTrigger>
        <TooltipContent>Helpful tooltip text</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * WithoutArrow — same tooltip, arrow disabled
 * ───────────────────────────────────────────────────────────────────────── */

export const WithoutArrow: Story = {
	render: () => (
		<TooltipProvider>
			<Tooltip>
				<TooltipTrigger asChild>
					<Button variant="secondary">No arrow</Button>
				</TooltipTrigger>
				<TooltipContent arrow={false}>No arrow on this one</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	),
};

makeLiveEditStory(WithoutArrow, {
	availableImports,
	code: `
import React from "react";
import { Button, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@servicenow/react-components";

export default function Story() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="secondary">No arrow</Button>
        </TooltipTrigger>
        <TooltipContent arrow={false}>No arrow on this one</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Positioned — content placed on a specific side
 * ───────────────────────────────────────────────────────────────────────── */

export const Positioned: Story = {
	render: () => (
		<TooltipProvider>
			<Tooltip>
				<TooltipTrigger asChild>
					<Button variant="secondary">Hover for tooltip below</Button>
				</TooltipTrigger>
				<TooltipContent side="bottom" align="start">
					Positioned below, aligned to the start
				</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	),
};

makeLiveEditStory(Positioned, {
	availableImports,
	code: `
import React from "react";
import { Button, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@servicenow/react-components";

export default function Story() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="secondary">Hover for tooltip below</Button>
        </TooltipTrigger>
        <TooltipContent side="bottom" align="start">
          Positioned below, aligned to the start
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * FastDelay — TooltipProvider with a short delayDuration
 * ───────────────────────────────────────────────────────────────────────── */

export const FastDelay: Story = {
	render: () => (
		<TooltipProvider delayDuration={100} disableHoverableContent>
			<Tooltip>
				<TooltipTrigger asChild>
					<Button variant="bare">Quick tooltip</Button>
				</TooltipTrigger>
				<TooltipContent>Shows almost instantly</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	),
};

makeLiveEditStory(FastDelay, {
	availableImports,
	code: `
import React from "react";
import { Button, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@servicenow/react-components";

export default function Story() {
  return (
    <TooltipProvider delayDuration={100} disableHoverableContent>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="bare">Quick tooltip</Button>
        </TooltipTrigger>
        <TooltipContent>Shows almost instantly</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
`.trim(),
});
