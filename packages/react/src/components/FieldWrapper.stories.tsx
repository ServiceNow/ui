import type { WidgetContext } from "@servicenow/core-components";
import type { Meta, StoryObj } from "@storybook/react";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { FieldWrapper } from "./FieldWrapper";
import { Input } from "./Input";

const meta = {
	title: "Components/Primitives/FieldWrapper",
	parameters: { layout: "centered" },
} satisfies Meta<typeof FieldWrapper>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

// FieldWrapper renders around a `WidgetContext` (the schema/UI contract every
// form widget receives) rather than plain label/hint/error props — these
// helpers build a minimal context for each demo.
function makeCtx(overrides: Partial<WidgetContext> = {}): WidgetContext {
	return {
		name: "short_description",
		schema: { type: "string", title: "Short description" },
		value: "",
		setValue: () => {},
		...overrides,
	} as WidgetContext;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Default — label + control, no hint, not required
 * ───────────────────────────────────────────────────────────────────────── */

export const Default: Story = {
	render: () => (
		<div style={{ width: 280 }}>
			<FieldWrapper ctx={makeCtx()}>
				<Input
					name="short_description"
					placeholder="Enter a short description"
				/>
			</FieldWrapper>
		</div>
	),
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { FieldWrapper, Input } from "@servicenow/react-components";

const ctx = {
  name: "short_description",
  schema: { type: "string", title: "Short description" },
  value: "",
  setValue: () => {},
};

export default function Story() {
  return (
    <div style={{ width: 280 }}>
      <FieldWrapper ctx={ctx}>
        <Input name="short_description" placeholder="Enter a short description" />
      </FieldWrapper>
    </div>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * WithHint — schema description surfaces as a tooltip over label + control
 * ───────────────────────────────────────────────────────────────────────── */

export const WithHint: Story = {
	render: () => (
		<div style={{ width: 280 }}>
			<FieldWrapper
				ctx={makeCtx({
					schema: {
						type: "string",
						title: "Assignment group",
						description: "The group responsible for working this record.",
					},
				})}
			>
				<Input name="assignment_group" placeholder="Select a group" />
			</FieldWrapper>
		</div>
	),
};

makeLiveEditStory(WithHint, {
	availableImports,
	code: `
import React from "react";
import { FieldWrapper, Input } from "@servicenow/react-components";

const ctx = {
  name: "assignment_group",
  schema: {
    type: "string",
    title: "Assignment group",
    description: "The group responsible for working this record.",
  },
  value: "",
  setValue: () => {},
};

export default function Story() {
  return (
    <div style={{ width: 280 }}>
      <FieldWrapper ctx={ctx}>
        <Input name="assignment_group" placeholder="Select a group" />
      </FieldWrapper>
    </div>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Required — ctx.required shows the asterisk + required label class
 * ───────────────────────────────────────────────────────────────────────── */

export const Required: Story = {
	render: () => (
		<div style={{ width: 280 }}>
			<FieldWrapper ctx={makeCtx({ required: true })}>
				<Input
					name="short_description"
					placeholder="Enter a short description"
				/>
			</FieldWrapper>
		</div>
	),
};

makeLiveEditStory(Required, {
	availableImports,
	code: `
import React from "react";
import { FieldWrapper, Input } from "@servicenow/react-components";

const ctx = {
  name: "short_description",
  schema: { type: "string", title: "Short description" },
  value: "",
  setValue: () => {},
  required: true,
};

export default function Story() {
  return (
    <div style={{ width: 280 }}>
      <FieldWrapper ctx={ctx}>
        <Input name="short_description" placeholder="Enter a short description" />
      </FieldWrapper>
    </div>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * ReadOnlyRequired — a read-only field never shows the required affordance,
 * even when ctx.required is true, since the user can't fill it in anyway.
 * ───────────────────────────────────────────────────────────────────────── */

export const ReadOnlyRequired: Story = {
	render: () => (
		<div style={{ width: 280 }}>
			<FieldWrapper
				ctx={makeCtx({ required: true, ui: { "ui:readonly": true } })}
			>
				<Input name="short_description" value="Email is down" readOnly />
			</FieldWrapper>
		</div>
	),
};

makeLiveEditStory(ReadOnlyRequired, {
	availableImports,
	code: `
import React from "react";
import { FieldWrapper, Input } from "@servicenow/react-components";

const ctx = {
  name: "short_description",
  schema: { type: "string", title: "Short description" },
  value: "Email is down",
  setValue: () => {},
  required: true,
  ui: { "ui:readonly": true },
};

export default function Story() {
  return (
    <div style={{ width: 280 }}>
      <FieldWrapper ctx={ctx}>
        <Input name="short_description" value="Email is down" readOnly />
      </FieldWrapper>
    </div>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * WithoutLabel — showLabel=false, for widgets (boolean, radio) that render
 * their own label/legend instead of relying on FieldWrapper's.
 * ───────────────────────────────────────────────────────────────────────── */

export const WithoutLabel: Story = {
	render: () => (
		<div style={{ width: 280 }}>
			<FieldWrapper ctx={makeCtx()} showLabel={false}>
				<label style={{ display: "flex", gap: 6, alignItems: "center" }}>
					<input type="checkbox" />
					Active
				</label>
			</FieldWrapper>
		</div>
	),
};

makeLiveEditStory(WithoutLabel, {
	availableImports,
	code: `
import React from "react";
import { FieldWrapper } from "@servicenow/react-components";

const ctx = {
  name: "active",
  schema: { type: "boolean", title: "Active" },
  value: false,
  setValue: () => {},
};

export default function Story() {
  return (
    <div style={{ width: 280 }}>
      <FieldWrapper ctx={ctx} showLabel={false}>
        <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <input type="checkbox" />
          Active
        </label>
      </FieldWrapper>
    </div>
  );
}
`.trim(),
});
