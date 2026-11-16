import { Cross2Icon } from "@radix-ui/react-icons";
import type { Meta, StoryObj } from "@storybook/react";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Button } from "./Button";
import {
	Popover,
	PopoverClose,
	PopoverContent,
	PopoverHeader,
	PopoverTrigger,
} from "./Popover";

const meta = {
	title: "Components/Primitives/Popover",
	parameters: { layout: "centered" },
} satisfies Meta<typeof Popover>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

/* ─────────────────────────────────────────────────────────────────────────
 * Default — click to open, simple text content
 * ───────────────────────────────────────────────────────────────────────── */

export const Default: Story = {
	render: () => (
		<Popover>
			<PopoverTrigger asChild>
				<Button variant="secondary">Open popover</Button>
			</PopoverTrigger>
			<PopoverContent>Simple popover content.</PopoverContent>
		</Popover>
	),
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { Button, Popover, PopoverContent, PopoverTrigger } from "@servicenow/nui-react";

export default function Story() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary">Open popover</Button>
      </PopoverTrigger>
      <PopoverContent>Simple popover content.</PopoverContent>
    </Popover>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * WithCloseButton — richer content with an explicit close trigger
 * ───────────────────────────────────────────────────────────────────────── */

export const WithCloseButton: Story = {
	render: () => (
		<Popover>
			<PopoverTrigger asChild>
				<Button variant="secondary">Edit settings</Button>
			</PopoverTrigger>
			<PopoverContent style={{ width: 240 }}>
				<div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
					<strong>Settings</strong>
					<p style={{ margin: 0 }}>Adjust your preferences here.</p>
					<PopoverClose asChild>
						<Button variant="tertiary" size="sm">
							Close
						</Button>
					</PopoverClose>
				</div>
			</PopoverContent>
		</Popover>
	),
};

makeLiveEditStory(WithCloseButton, {
	availableImports,
	code: `
import React from "react";
import { Button, Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@servicenow/nui-react";

export default function Story() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary">Edit settings</Button>
      </PopoverTrigger>
      <PopoverContent style={{ width: 240 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <strong>Settings</strong>
          <p style={{ margin: 0 }}>Adjust your preferences here.</p>
          <PopoverClose asChild>
            <Button variant="tertiary" size="sm">
              Close
            </Button>
          </PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Positioned — content placed on a specific side without an arrow
 * ───────────────────────────────────────────────────────────────────────── */

export const Positioned: Story = {
	render: () => (
		<Popover>
			<PopoverTrigger asChild>
				<Button variant="secondary">Open to the right</Button>
			</PopoverTrigger>
			<PopoverContent side="right" align="start" arrow={false}>
				Positioned to the right, no arrow.
			</PopoverContent>
		</Popover>
	),
};

makeLiveEditStory(Positioned, {
	availableImports,
	code: `
import React from "react";
import { Button, Popover, PopoverContent, PopoverTrigger } from "@servicenow/nui-react";

export default function Story() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary">Open to the right</Button>
      </PopoverTrigger>
      <PopoverContent side="right" align="start" arrow={false}>
        Positioned to the right, no arrow.
      </PopoverContent>
    </Popover>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * WithHeader — a title row divided from the content, with the close button
 * at its end
 * ───────────────────────────────────────────────────────────────────────── */

export const WithHeader: Story = {
	render: () => (
		<Popover>
			<PopoverTrigger asChild>
				<Button variant="secondary">Notification settings</Button>
			</PopoverTrigger>
			<PopoverContent style={{ width: 280 }}>
				<PopoverHeader>
					Notifications
					<PopoverClose asChild>
						<Button variant="bare" size="sm" iconOnly aria-label="Close">
							<Cross2Icon aria-hidden />
						</Button>
					</PopoverClose>
				</PopoverHeader>
				<p style={{ margin: 0 }}>Choose which updates reach you by email.</p>
			</PopoverContent>
		</Popover>
	),
};

makeLiveEditStory(WithHeader, {
	availableImports,
	code: `
import React from "react";
import {
  Button,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverHeader,
  PopoverTrigger,
} from "@servicenow/nui-react";
import { Cross2Icon } from "@servicenow/nui-react/icons";

export default function Story() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary">Notification settings</Button>
      </PopoverTrigger>
      <PopoverContent style={{ width: 280 }}>
        <PopoverHeader>
          Notifications
          <PopoverClose asChild>
            <Button variant="bare" size="sm" iconOnly aria-label="Close">
              <Cross2Icon aria-hidden />
            </Button>
          </PopoverClose>
        </PopoverHeader>
        <p style={{ margin: 0 }}>Choose which updates reach you by email.</p>
      </PopoverContent>
    </Popover>
  );
}
`.trim(),
});
