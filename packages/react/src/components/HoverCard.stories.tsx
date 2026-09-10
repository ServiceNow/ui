import type { Meta, StoryObj } from "@storybook/react";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Avatar } from "./Avatar";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./HoverCard";

const meta = {
	title: "Components/Primitives/HoverCard",
	parameters: { layout: "centered" },
} satisfies Meta<typeof HoverCard>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

/* ─────────────────────────────────────────────────────────────────────────
 * Default — simple text content
 * ───────────────────────────────────────────────────────────────────────── */

export const Default: Story = {
	render: () => (
		<HoverCard>
			<HoverCardTrigger href="#" onClick={(e) => e.preventDefault()}>
				Hover this link
			</HoverCardTrigger>
			<HoverCardContent>More context appears here on hover.</HoverCardContent>
		</HoverCard>
	),
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@servicenow/react-components";

export default function Story() {
  return (
    <HoverCard>
      <HoverCardTrigger href="#" onClick={(e) => e.preventDefault()}>
        Hover this link
      </HoverCardTrigger>
      <HoverCardContent>More context appears here on hover.</HoverCardContent>
    </HoverCard>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * UserProfile — richer content composed with Avatar
 * ───────────────────────────────────────────────────────────────────────── */

export const UserProfile: Story = {
	render: () => (
		<HoverCard>
			<HoverCardTrigger href="#" onClick={(e) => e.preventDefault()}>
				@fred.luddy
			</HoverCardTrigger>
			<HoverCardContent style={{ width: 240 }}>
				<div style={{ display: "flex", gap: 12, alignItems: "center" }}>
					<Avatar fallback="FL" />
					<div>
						<strong>Fred Luddy</strong>
						<p style={{ margin: 0, fontSize: 12 }}>Founder</p>
					</div>
				</div>
			</HoverCardContent>
		</HoverCard>
	),
};

makeLiveEditStory(UserProfile, {
	availableImports,
	code: `
import React from "react";
import { Avatar, HoverCard, HoverCardContent, HoverCardTrigger } from "@servicenow/react-components";

export default function Story() {
  return (
    <HoverCard>
      <HoverCardTrigger href="#" onClick={(e) => e.preventDefault()}>
        @fred.luddy
      </HoverCardTrigger>
      <HoverCardContent style={{ width: 240 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <Avatar fallback="FL" />
          <div>
            <strong>Fred Luddy</strong>
            <p style={{ margin: 0, fontSize: 12 }}>Founder</p>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Positioned — content placed on a specific side without an arrow
 * ───────────────────────────────────────────────────────────────────────── */

export const Positioned: Story = {
	render: () => (
		<HoverCard>
			<HoverCardTrigger href="#" onClick={(e) => e.preventDefault()}>
				Hover for content below
			</HoverCardTrigger>
			<HoverCardContent side="bottom" align="start" arrow={false}>
				Positioned below, aligned to the start, no arrow.
			</HoverCardContent>
		</HoverCard>
	),
};

makeLiveEditStory(Positioned, {
	availableImports,
	code: `
import React from "react";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@servicenow/react-components";

export default function Story() {
  return (
    <HoverCard>
      <HoverCardTrigger href="#" onClick={(e) => e.preventDefault()}>
        Hover for content below
      </HoverCardTrigger>
      <HoverCardContent side="bottom" align="start" arrow={false}>
        Positioned below, aligned to the start, no arrow.
      </HoverCardContent>
    </HoverCard>
  );
}
`.trim(),
});
