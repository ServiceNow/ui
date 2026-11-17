import type { Meta, StoryObj } from "@storybook/react";
import { IconGallery } from "../stories/IconGallery";

/**
 * The icon set the components use themselves, re-exported from
 * `@servicenow/nui-react/icons`. Search by name, then click an icon to copy
 * its import line.
 *
 * A single story rather than an MDX page, so the toolbar (theme, density,
 * backgrounds/grid, outline, measure) applies to it: those all run as story
 * decorators. No autodocs page, and the story is named after the title's
 * last segment, so Storybook hoists it to a single "Icons" sidebar entry.
 */
const meta = {
	title: "Components/Primitives/Icons",
	component: IconGallery,
	tags: ["!autodocs"],
} satisfies Meta<typeof IconGallery>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Icons: Story = {};
