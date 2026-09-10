import type { Meta, StoryObj } from "@storybook/react";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { ScrollArea } from "./ScrollArea";

const meta = {
	title: "Components/Primitives/ScrollArea",
	parameters: { layout: "padded" },
} satisfies Meta<typeof ScrollArea>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

const tags = Array.from({ length: 40 }, (_, i) => `Tag ${i + 1}`);

/* ─────────────────────────────────────────────────────────────────────────
 * Vertical — a fixed-height container with a long list of content
 * ───────────────────────────────────────────────────────────────────────── */

export const Vertical: Story = {
	render: () => (
		<ScrollArea style={{ height: 200, width: 260 }}>
			<div style={{ padding: 12 }}>
				{tags.map((tag) => (
					<p key={tag} style={{ margin: "0 0 8px" }}>
						{tag}
					</p>
				))}
			</div>
		</ScrollArea>
	),
};

makeLiveEditStory(Vertical, {
	availableImports,
	code: `
import React from "react";
import { ScrollArea } from "@servicenow/react-components";

const tags = Array.from({ length: 40 }, (_, i) => \`Tag \${i + 1}\`);

export default function Story() {
  return (
    <ScrollArea style={{ height: 200, width: 260 }}>
      <div style={{ padding: 12 }}>
        {tags.map((tag) => (
          <p key={tag} style={{ margin: "0 0 8px" }}>
            {tag}
          </p>
        ))}
      </div>
    </ScrollArea>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Horizontal — wide content inside a fixed-width container
 * ───────────────────────────────────────────────────────────────────────── */

export const Horizontal: Story = {
	render: () => (
		<ScrollArea style={{ width: 320 }}>
			<div
				style={{ display: "flex", gap: 8, padding: 12, width: "max-content" }}
			>
				{tags.slice(0, 15).map((tag) => (
					<span
						key={tag}
						style={{
							padding: "4px 12px",
							background: "var(--ds-color-neutral-100, #eee)",
							borderRadius: 999,
							whiteSpace: "nowrap",
						}}
					>
						{tag}
					</span>
				))}
			</div>
		</ScrollArea>
	),
};

makeLiveEditStory(Horizontal, {
	availableImports,
	code: `
import React from "react";
import { ScrollArea } from "@servicenow/react-components";

const tags = Array.from({ length: 15 }, (_, i) => \`Tag \${i + 1}\`);

export default function Story() {
  return (
    <ScrollArea style={{ width: 320 }}>
      <div style={{ display: "flex", gap: 8, padding: 12, width: "max-content" }}>
        {tags.map((tag) => (
          <span
            key={tag}
            style={{
              padding: "4px 12px",
              background: "var(--ds-color-neutral-100, #eee)",
              borderRadius: 999,
              whiteSpace: "nowrap",
            }}
          >
            {tag}
          </span>
        ))}
      </div>
    </ScrollArea>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * CustomViewportClass — viewportClassName applied to the inner viewport
 * ───────────────────────────────────────────────────────────────────────── */

export const CustomViewportClass: Story = {
	render: () => (
		<ScrollArea
			style={{ height: 160, width: 260 }}
			viewportClassName="custom-viewport-padding"
		>
			<div style={{ padding: 24 }}>
				{tags.slice(0, 10).map((tag) => (
					<p key={tag} style={{ margin: "0 0 8px" }}>
						{tag}
					</p>
				))}
			</div>
		</ScrollArea>
	),
};

makeLiveEditStory(CustomViewportClass, {
	availableImports,
	code: `
import React from "react";
import { ScrollArea } from "@servicenow/react-components";

const tags = Array.from({ length: 10 }, (_, i) => \`Tag \${i + 1}\`);

export default function Story() {
  return (
    <ScrollArea style={{ height: 160, width: 260 }} viewportClassName="custom-viewport-padding">
      <div style={{ padding: 24 }}>
        {tags.map((tag) => (
          <p key={tag} style={{ margin: "0 0 8px" }}>
            {tag}
          </p>
        ))}
      </div>
    </ScrollArea>
  );
}
`.trim(),
});
