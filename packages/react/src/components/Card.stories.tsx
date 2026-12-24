import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Button } from "./Button";
import {
	Card,
	CardBody,
	CardFooter,
	CardHeader,
	CardSubtitle,
	CardTitle,
} from "./Card";

const meta = {
	title: "Components/Base/Card",
	component: Card,
	parameters: { layout: "padded" },
} satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

export const Default: Story = {
	render: () => (
		<Card style={{ maxWidth: 360 }}>
			<CardHeader>
				<CardTitle>Incident INC0010001</CardTitle>
				<CardSubtitle>Email is down</CardSubtitle>
			</CardHeader>
			<CardBody>
				<p>
					Users are unable to send or receive email. Investigating the mail
					relay service.
				</p>
			</CardBody>
			<CardFooter>
				<Button size="sm" variant="secondary" onClick={fn()}>
					Dismiss
				</Button>
				<Button size="sm" onClick={fn()}>
					View details
				</Button>
			</CardFooter>
		</Card>
	),
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardSubtitle,
  CardBody,
  CardFooter,
  Button,
} from "@servicenow/ui-react";

export default function Story() {
  return (
    <Card style={{ maxWidth: 360 }}>
      <CardHeader>
        <CardTitle>Incident INC0010001</CardTitle>
        <CardSubtitle>Email is down</CardSubtitle>
      </CardHeader>
      <CardBody>
        <p>
          Users are unable to send or receive email. Investigating the mail
          relay service.
        </p>
      </CardBody>
      <CardFooter>
        <Button size="sm" variant="secondary">Dismiss</Button>
        <Button size="sm">View details</Button>
      </CardFooter>
    </Card>
  );
}
`.trim(),
});

export const Raised: Story = {
	render: () => (
		<Card raised style={{ maxWidth: 360 }}>
			<CardHeader>
				<CardTitle>Raised card</CardTitle>
				<CardSubtitle>Uses the raised prop for extra elevation</CardSubtitle>
			</CardHeader>
			<CardBody>
				<p>Raised cards stand out from the page background.</p>
			</CardBody>
		</Card>
	),
};

makeLiveEditStory(Raised, {
	availableImports,
	code: `
import React from "react";
import { Card, CardHeader, CardTitle, CardSubtitle, CardBody } from "@servicenow/ui-react";

export default function Story() {
  return (
    <Card raised style={{ maxWidth: 360 }}>
      <CardHeader>
        <CardTitle>Raised card</CardTitle>
        <CardSubtitle>Uses the raised prop for extra elevation</CardSubtitle>
      </CardHeader>
      <CardBody>
        <p>Raised cards stand out from the page background.</p>
      </CardBody>
    </Card>
  );
}
`.trim(),
});

const openCard = fn();

export const Interactive: Story = {
	render: () => (
		<Card
			interactive
			role="button"
			tabIndex={0}
			onClick={openCard}
			onKeyDown={(event) => {
				if (event.key !== "Enter" && event.key !== " ") return;
				event.preventDefault();
				openCard();
			}}
			style={{ maxWidth: 360 }}
		>
			<CardHeader>
				<CardTitle>Interactive card</CardTitle>
				<CardSubtitle>Lifts on hover; focusable</CardSubtitle>
			</CardHeader>
			<CardBody>
				<p>The whole card is the click target.</p>
			</CardBody>
		</Card>
	),
};

makeLiveEditStory(Interactive, {
	availableImports,
	code: `
import React from "react";
import { Card, CardHeader, CardTitle, CardSubtitle, CardBody } from "@servicenow/ui-react";

export default function Story() {
  const open = () => alert("Opened");
  return (
    <Card
      interactive
      role="button"
      tabIndex={0}
      onClick={open}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        open();
      }}
      style={{ maxWidth: 360 }}
    >
      <CardHeader>
        <CardTitle>Interactive card</CardTitle>
        <CardSubtitle>Lifts on hover; focusable</CardSubtitle>
      </CardHeader>
      <CardBody>
        <p>The whole card is the click target.</p>
      </CardBody>
    </Card>
  );
}
`.trim(),
});

export const TitleOnly: Story = {
	render: () => (
		<Card style={{ maxWidth: 360 }}>
			<CardHeader>
				<CardTitle>No subtitle needed</CardTitle>
			</CardHeader>
			<CardBody>
				<p>CardHeader only requires a CardTitle — CardSubtitle is optional.</p>
			</CardBody>
		</Card>
	),
};

makeLiveEditStory(TitleOnly, {
	availableImports,
	code: `
import React from "react";
import { Card, CardHeader, CardTitle, CardBody } from "@servicenow/ui-react";

export default function Story() {
  return (
    <Card style={{ maxWidth: 360 }}>
      <CardHeader>
        <CardTitle>No subtitle needed</CardTitle>
      </CardHeader>
      <CardBody>
        <p>CardHeader only requires a CardTitle — CardSubtitle is optional.</p>
      </CardBody>
    </Card>
  );
}
`.trim(),
});

export const Minimal: Story = {
	render: () => (
		<Card style={{ maxWidth: 360 }}>
			<CardBody>
				<p>
					A card can be used with just a body — header and footer are optional.
				</p>
			</CardBody>
		</Card>
	),
};

makeLiveEditStory(Minimal, {
	availableImports,
	code: `
import React from "react";
import { Card, CardBody } from "@servicenow/ui-react";

export default function Story() {
  return (
    <Card style={{ maxWidth: 360 }}>
      <CardBody>
        <p>A card can be used with just a body — header and footer are optional.</p>
      </CardBody>
    </Card>
  );
}
`.trim(),
});

export const DarkThemeOnLightHostPage: Story = {
	name: "Dark theme on a light host page (interaction)",
	tags: ["!dev", "interaction"],
	render: () => (
		<div data-theme="dark" style={{ color: "#161b1c" }}>
			<Card>
				<CardHeader>
					<CardTitle>Order</CardTitle>
					<span data-testid="header-extra">Header extra</span>
				</CardHeader>
				<CardBody data-testid="body">Body text</CardBody>
				<CardFooter>
					<span data-testid="footer-text">$43.19</span>
				</CardFooter>
			</Card>
		</div>
	),
	play: async ({ canvasElement }) => {
		const colorOf = (testId: string) => {
			const el = canvasElement.querySelector(`[data-testid="${testId}"]`);
			if (!el) throw new Error(`missing ${testId}`);
			return getComputedStyle(el).color;
		};
		const primary = colorOf("body");
		await expect(colorOf("header-extra")).toBe(primary);
		await expect(colorOf("footer-text")).toBe(primary);
	},
};

export const NarrowFooter: Story = {
	tags: ["interaction"],
	render: () => (
		<Card style={{ width: 240 }}>
			<CardBody>Desk 2-14</CardBody>
			<CardFooter>
				<Button size="sm" variant="tertiary">
					Edit desk
				</Button>
				<Button size="sm" variant="secondary">
					Check in
				</Button>
				<Button size="sm">Book desk</Button>
			</CardFooter>
		</Card>
	),
	play: async ({ canvas }) => {
		const button = await canvas.findByRole("button", { name: "Edit desk" });
		await expect(button.offsetLeft).toBeGreaterThanOrEqual(
			button.parentElement?.offsetLeft ?? Number.NaN,
		);
	},
};

makeLiveEditStory(NarrowFooter, {
	availableImports,
	code: `
import React from "react";
import { Button, Card, CardBody, CardFooter } from "@servicenow/ui-react";

export default function Story() {
  return (
    <Card style={{ width: 240 }}>
      <CardBody>Desk 2-14</CardBody>
      <CardFooter>
        <Button size="sm" variant="tertiary">Edit desk</Button>
        <Button size="sm" variant="secondary">Check in</Button>
        <Button size="sm">Book desk</Button>
      </CardFooter>
    </Card>
  );
}
`.trim(),
});
