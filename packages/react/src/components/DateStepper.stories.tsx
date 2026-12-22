import type { Meta, StoryObj } from "@storybook/react";
import { type ComponentProps, useState } from "react";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { DateStepper } from "./DateStepper";

const meta = {
	title: "Components/Base/DateStepper",
	component: DateStepper,
	parameters: { layout: "padded" },
} satisfies Meta<typeof DateStepper>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

function ControlledDateStepper(
	props: Omit<ComponentProps<typeof DateStepper>, "value" | "onValueChange">,
) {
	const [day, setDay] = useState(() => new Date(2026, 11, 22));
	return <DateStepper value={day} onValueChange={setDay} {...props} />;
}

export const Default: Story = {
	args: { value: new Date(2026, 11, 22), onValueChange: () => {} },
	render: () => <ControlledDateStepper aria-label="Bookings for" />,
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React, { useState } from "react";
import { DateStepper } from "@servicenow/ui-react";

export default function Story() {
  const [day, setDay] = useState(() => new Date());
  return (
    <DateStepper aria-label="Bookings for" value={day} onValueChange={setDay} />
  );
}
`.trim(),
});

export const Localized: Story = {
	args: { value: new Date(2026, 11, 22), onValueChange: () => {} },
	render: () => (
		<ControlledDateStepper
			aria-label="Buchungen am"
			locale="de-DE"
			format={{ weekday: "long", day: "numeric", month: "long" }}
			labels={{
				previous: "Vorheriger Tag",
				next: "Nächster Tag",
				today: "Heute",
			}}
			size="sm"
		/>
	),
};

makeLiveEditStory(Localized, {
	availableImports,
	code: `
import React, { useState } from "react";
import { DateStepper } from "@servicenow/ui-react";

export default function Story() {
  const [day, setDay] = useState(() => new Date());
  return (
    <DateStepper
      aria-label="Buchungen am"
      value={day}
      onValueChange={setDay}
      locale="de-DE"
      format={{ weekday: "long", day: "numeric", month: "long" }}
      labels={{ previous: "Vorheriger Tag", next: "Nächster Tag", today: "Heute" }}
      size="sm"
    />
  );
}
`.trim(),
});
