import type { Meta, StoryObj } from "@storybook/react";
import type { JSONSchema7 } from "json-schema";
import React, { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { formFixtures, sysUserFixture } from "../stories/fixtures";
import { NowSchemaField } from "./NowSchemaField";
import type { NowSchemaFormProps } from "./NowSchemaForm";
import { NowSchemaForm } from "./NowSchemaForm";

type SchemaFormArgs = Extract<NowSchemaFormProps, { schema: JSONSchema7 }>;

const meta = {
	title: "NowSchemaForm",
	component: NowSchemaForm,
	parameters: { layout: "padded" },
	argTypes: { onSubmit: { action: "submitted" } },
	// `fn()` makes onSubmit a spy so play functions can assert on it.
	// Storybook resets it before each story.
	args: { onSubmit: fn() },
} satisfies Meta<SchemaFormArgs>;

export default meta;
type Story = StoryObj<SchemaFormArgs>;

// `__esModule: true` stops the CJS interop shim from double-wrapping this
// object, so `import React from "react"` in evaluated code resolves to the
// real React namespace and React.createElement works.
const availableImports = {
	react: { __esModule: true, default: React, useState },
	"@servicenow/react-components": { NowSchemaForm, NowSchemaField },
};

// Virtual module injected into the live editor for sys_user stories.
// Keeps the editor focused on component code — schema/data are pre-loaded.
const sysUserPreset = {
	schema: sysUserFixture.schema,
	ui: sysUserFixture.ui,
	initialData: sysUserFixture.data,
};

const sysUserImports = {
	...availableImports,
	"story:preset": sysUserPreset,
};

// Table mode fetches live schema + record through the Storybook dev-server
// proxy (see .storybook/instance-proxy.ts) — only reachable under
// `storybook dev`. `import.meta.env.DEV` is false in the deployed static
// build, so Default falls back to the schema-mode fixture there.
const useLive = import.meta.env.DEV;

/* ─────────────────────────────────────────────────────────────────────────
 * 1. Default — sys_user full form  (table mode in POC → schema mode here)
 * ───────────────────────────────────────────────────────────────────────── */

export const Default: Story = {
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>(
			sysUserFixture.data,
		);
		return useLive ? (
			<NowSchemaForm
				table="sys_user"
				sysId="62826bf03710200044e0bfc8bcbe5df1"
			/>
		) : (
			<NowSchemaForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				onSubmit={onSubmit}
				submitLabel="Save"
			/>
		);
	},
};

// One mode is live code, ready to fiddle with; the other is a complete,
// self-contained alternative tucked in a block comment below it — each
// carries its own imports, so either can be lifted out wholesale.
const liveSnippet = `
// Table mode — fetches live schema + record via \`storybook dev\`'s /api proxy.

import React from "react";
import { NowSchemaForm } from "@servicenow/react-components";

export default function Story() {
  return (
    <NowSchemaForm table="sys_user" sysId="62826bf03710200044e0bfc8bcbe5df1" />
  );
}
`.trim();

const schemaSnippet = `
// Schema mode (BYO) — supply schema + data directly, no live instance required.

import React, { useState } from "react";
import { NowSchemaForm } from "@servicenow/react-components";
import { schema, ui, initialData } from "story:preset";

export default function Story() {
  const [data, setData] = useState(initialData);
  return (
    <NowSchemaForm
      schema={schema}
      ui={ui}
      data={data}
      onChange={setData}
      submitLabel="Save"
    />
  );
}
`.trim();

makeLiveEditStory(Default, {
	availableImports: sysUserImports,
	code: `
${useLive ? liveSnippet : schemaSnippet}


/**
${useLive ? schemaSnippet : liveSnippet}
*/
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * 2. Schema filtered — selective render with NowSchemaField children
 * ───────────────────────────────────────────────────────────────────────── */

export const SchemaFiltered: Story = {
	name: "Schema filtered",
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>(
			sysUserFixture.data,
		);
		return (
			<NowSchemaForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				onSubmit={onSubmit}
				submitLabel="Save"
				selective
			>
				<NowSchemaField name="user_name" readOnly />
				<NowSchemaField name="first_name" />
				<NowSchemaField name="last_name" />
				<NowSchemaField name="email" />
				<NowSchemaField name="title" />
				<NowSchemaField name="department" />
			</NowSchemaForm>
		);
	},
};

makeLiveEditStory(SchemaFiltered, {
	availableImports: sysUserImports,
	code: `
import React, { useState } from "react";
import { NowSchemaForm, NowSchemaField } from "@servicenow/react-components";
import { schema, ui, initialData } from "story:preset";

export default function Story() {
  const [data, setData] = useState(initialData);
  return (
    <NowSchemaForm
      schema={schema}
      ui={ui}
      data={data}
      onChange={setData}
      selective
    >
      <NowSchemaField name="user_name" readOnly />
      <NowSchemaField name="first_name" />
      <NowSchemaField name="last_name" />
      <NowSchemaField name="email" />
      <NowSchemaField name="title" />
      <NowSchemaField name="department" />
    </NowSchemaForm>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * 3. UI overrides — per-field placeholder / description / widget overrides
 * ───────────────────────────────────────────────────────────────────────── */

export const UiOverrides: Story = {
	name: "UI overrides",
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>(
			sysUserFixture.data,
		);
		return (
			<NowSchemaForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				onSubmit={onSubmit}
				submitLabel="Save"
			>
				<NowSchemaField name="user_name" placeholder="e.g. jackie.chan" />
				<NowSchemaField
					name="email"
					description="Where notifications are sent"
				/>
				<NowSchemaField name="notification" widget="radio" />
				<NowSchemaField name="active" />
			</NowSchemaForm>
		);
	},
};

makeLiveEditStory(UiOverrides, {
	availableImports: sysUserImports,
	code: `
import React, { useState } from "react";
import { NowSchemaForm, NowSchemaField } from "@servicenow/react-components";
import { schema, ui, initialData } from "story:preset";

export default function Story() {
  const [data, setData] = useState(initialData);
  return (
    <NowSchemaForm
      schema={schema}
      ui={ui}
      data={data}
      onChange={setData}
    >
      <NowSchemaField name="user_name" placeholder="e.g. jackie.chan" />
      <NowSchemaField name="email" description="Where notifications are sent" />
      <NowSchemaField name="notification" widget="radio" />
      <NowSchemaField name="active" />
    </NowSchemaForm>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * 4. Custom render — NowSchemaField render escape hatch
 * ───────────────────────────────────────────────────────────────────────── */

export const CustomRender: Story = {
	name: "Custom render",
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>(
			sysUserFixture.data,
		);
		return (
			<NowSchemaForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				onSubmit={onSubmit}
				submitLabel="Save"
			>
				<NowSchemaField
					name="first_name"
					render={({ value, setValue }) => (
						<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
							<label
								htmlFor="custom-first-name"
								style={{
									padding: "2px 8px",
									borderRadius: 12,
									background: "#dbeafe",
									color: "#1e3a8a",
									fontSize: 12,
									fontWeight: 600,
								}}
							>
								First name
							</label>
							<input
								id="custom-first-name"
								type="text"
								value={(value as string) ?? ""}
								onChange={(e) => setValue(e.target.value)}
								placeholder="edit first name…"
								style={{
									flex: 1,
									padding: "4px 8px",
									border: "1px solid #c0c7d0",
									borderRadius: 4,
									font: "inherit",
								}}
							/>
						</div>
					)}
				/>
			</NowSchemaForm>
		);
	},
};

makeLiveEditStory(CustomRender, {
	availableImports: sysUserImports,
	code: `
import React, { useState } from "react";
import { NowSchemaForm, NowSchemaField } from "@servicenow/react-components";
import { schema, ui, initialData } from "story:preset";

export default function Story() {
  const [data, setData] = useState(initialData);
  return (
    <NowSchemaForm
      schema={schema}
      ui={ui}
      data={data}
      onChange={setData}
    >
      <NowSchemaField
        name="first_name"
        render={({ value, setValue }) => (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <label htmlFor="custom-first-name" style={{
              padding: '2px 8px', borderRadius: 12,
              background: '#dbeafe', color: '#1e3a8a',
              fontSize: 12, fontWeight: 600,
            }}>
              First name
            </label>
            <input
              id="custom-first-name"
              type="text"
              value={value ?? ''}
              onChange={(e) => setValue(e.target.value)}
              placeholder="edit first name…"
              style={{
                flex: 1, padding: '4px 8px',
                border: '1px solid #c0c7d0', borderRadius: 4, font: 'inherit',
              }}
            />
          </div>
        )}
      />
    </NowSchemaForm>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * 5. Intercept submit — onSubmit with validate-then-prevent pattern
 * ───────────────────────────────────────────────────────────────────────── */

export const InterceptSubmit: Story = {
	name: "Intercept submit",
	render: () => {
		const [data, setData] = useState<Record<string, unknown>>(
			sysUserFixture.data,
		);
		return (
			<NowSchemaForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				submitLabel="Save (intercepted)"
				onSubmit={async ({ data: d, preventDefault }) => {
					console.log("[story] consumer intercepted submit:", d);
					if (!d.user_name) {
						preventDefault();
						alert("user_name is required — cancelling save.");
					}
				}}
			/>
		);
	},
};

makeLiveEditStory(InterceptSubmit, {
	availableImports: sysUserImports,
	code: `
import React, { useState } from "react";
import { NowSchemaForm } from "@servicenow/react-components";
import { schema, ui, initialData } from "story:preset";

// onSubmit receives { data, preventDefault }.
//
//   1. Your handler runs first (awaited if async).
//   2. The default save runs AFTER — UNLESS you call preventDefault().
//
// Try clearing user_name and clicking Save to see preventDefault in action.

export default function Story() {
  const [data, setData] = useState(initialData);
  return (
    <NowSchemaForm
      schema={schema}
      ui={ui}
      data={data}
      onChange={setData}
      submitLabel="Save (intercepted)"
      onSubmit={async ({ data, preventDefault }) => {
        console.log('[story] intercepted submit:', data);
        if (!data.user_name) {
          preventDefault();
          alert('user_name is required — cancelling save.');
          return;
        }
        // preventDefault()  // ← uncomment to skip the default save entirely
      }}
    />
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * 6. BYO schema — hand-authored schema; full schema shown in editor
 * ───────────────────────────────────────────────────────────────────────── */

export const BYOSchema: Story = {
	name: "BYO schema",
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>(
			formFixtures.byoSchema.data,
		);
		return (
			<NowSchemaForm
				schema={formFixtures.byoSchema.schema}
				ui={formFixtures.byoSchema.ui}
				data={data}
				onChange={(next) => setData(next)}
				onSubmit={onSubmit}
				submitLabel="Save"
			/>
		);
	},
};

makeLiveEditStory(BYOSchema, {
	availableImports,
	code: `
import React, { useState } from "react";
import { NowSchemaForm } from "@servicenow/react-components";

const schema = {
  type: "object",
  properties: {
    title:     { type: "string",  title: "Title",     maxLength: 80 },
    body:      { type: "string",  title: "Body" },
    priority:  {
      type: "string", title: "Priority",
      oneOf: [
        { const: "low",  title: "Low"    },
        { const: "med",  title: "Medium" },
        { const: "high", title: "High"   },
      ],
    },
    published: { type: "boolean", title: "Published" },
    due_date:  { type: "string",  title: "Due date",  format: "date" },
  },
  required: ["title"],
};

const ui = {
  fields: {
    body:     { "ui:widget": "textarea", "ui:options": { rows: 4 } },
    priority: { "ui:widget": "radio" },
  },
};

export default function Story() {
  const [data, setData] = useState({
    title: "Hello, world",
    priority: "med",
    published: true,
  });
  return (
    <NowSchemaForm
      schema={schema}
      ui={ui}
      data={data}
      onChange={setData}
      submitLabel="Save"
    />
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * 7. Kitchen sink — every widget type; full schema shown in editor
 * ───────────────────────────────────────────────────────────────────────── */

export const KitchenSink: Story = {
	name: "Kitchen sink (all widgets)",
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>(
			formFixtures.kitchenSink.data,
		);
		return (
			<NowSchemaForm
				schema={formFixtures.kitchenSink.schema}
				ui={formFixtures.kitchenSink.ui}
				data={data}
				onChange={(next) => setData(next)}
				onSubmit={onSubmit}
				submitLabel="Save"
			/>
		);
	},
};

makeLiveEditStory(KitchenSink, {
	availableImports,
	code: `
import React, { useState } from "react";
import { NowSchemaForm } from "@servicenow/react-components";

const schema = {
  type: "object",
  properties: {
    short_description: { type: "string",  title: "Short description", maxLength: 160 },
    description: {
      type: "string", title: "Description",
      description: "Rendered as textarea via UI Schema", maxLength: 4000,
    },
    active:         { type: "boolean", title: "Active" },
    priority_count: { type: "integer", title: "Priority order", minimum: 0, maximum: 10 },
    risk_score:     { type: "number",  title: "Risk score", description: "Decimal allowed", minimum: 0, maximum: 100 },
    state: {
      type: "string", title: "State (select)",
      oneOf: [
        { const: "1", title: "New"         },
        { const: "2", title: "In Progress" },
        { const: "6", title: "Resolved"    },
        { const: "7", title: "Closed"      },
      ],
    },
    priority: {
      type: "string", title: "Priority (radio)",
      oneOf: [
        { const: "1", title: "1 - Critical" },
        { const: "2", title: "2 - High"     },
        { const: "3", title: "3 - Moderate" },
        { const: "4", title: "4 - Low"      },
      ],
    },
    opened_at:   { type: "string", format: "date-time", title: "Opened at" },
    due_date:    { type: "string", format: "date",      title: "Due date" },
    email:       { type: "string", format: "email",     title: "Contact email" },
    homepage:    { type: "string", format: "uri",       title: "Homepage" },
    api_token:   { type: "string", title: "API token (password)" },
    assigned_to: {
      type: "string", title: "Assigned to (reference)",
      "x-snc-reference": { table: "sys_user", displayField: "name" },
    },
    unknown_type: { type: "string", format: "binary", title: "Unknown format (fallback)" },
  },
  required: ["short_description"],
};

const ui = {
  fields: {
    description: { "ui:widget": "textarea", "ui:placeholder": "Type some details…", "ui:options": { rows: 5 } },
    priority:    { "ui:widget": "radio" },
    api_token:   { "ui:widget": "password" },
  },
  layout: {
    sections: [
      { sysId: "incident-overview", caption: "", captionDisplay: "Incident",
        rows: [
          [{ fields: ["short_description"] }, { fields: ["state"] }],
          [{ fields: ["description"] }],
          [{ fields: ["priority"] }, { fields: ["priority_count", "risk_score"] }],
        ],
      },
      { sysId: "incident-people", caption: "", captionDisplay: "People & timing",
        rows: [
          [{ fields: ["email"] }, { fields: ["assigned_to"] }],
          [{ fields: ["opened_at"] }, { fields: ["due_date"] }],
        ],
      },
      { sysId: "incident-misc", caption: "", captionDisplay: "Misc",
        rows: [[{ fields: ["homepage", "api_token"] }, { fields: ["active", "unknown_type"] }]],
      },
    ],
  },
};

export default function Story() {
  const [data, setData] = useState({
    short_description: "Email is down",
    description: "",
    active: true,
    priority_count: 3,
    risk_score: 7.5,
    state: "2",
    priority: "2",
    opened_at: "2026-06-01T09:30:00",
    due_date: "2026-06-15",
    email: "admin@example.com",
    homepage: "https://example.com",
    api_token: "",
    assigned_to: "62826bf03710200044e0bfc8bcbe5df1",
    unknown_type: "(binary data)",
  });
  return (
    <NowSchemaForm
      schema={schema}
      ui={ui}
      data={data}
      onChange={setData}
      submitLabel="Save"
    />
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * 8. Empty — blank schema; full schema shown in editor
 * ───────────────────────────────────────────────────────────────────────── */

export const Empty: Story = {
	name: "Empty (start from scratch)",
	render: () => {
		const [data, setData] = useState<Record<string, unknown>>({});
		return (
			<NowSchemaForm
				schema={formFixtures.empty.schema}
				ui={formFixtures.empty.ui}
				data={data}
				onChange={(next) => setData(next)}
			/>
		);
	},
};

makeLiveEditStory(Empty, {
	availableImports,
	code: `
import React, { useState } from "react";
import { NowSchemaForm } from "@servicenow/react-components";

const schema = { type: "object", properties: {} };
const ui = { fields: {} };

export default function Story() {
  const [data, setData] = useState({});
  return (
    <NowSchemaForm
      schema={schema}
      ui={ui}
      data={data}
      onChange={setData}
    />
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Interaction tests — NOT wrapped with makeLiveEditStory.
 *
 * Each story below is a dedicated interaction-test variant of the demo story
 * above it. Keeping them separate lets the live-editor stories stay intact
 * while giving the Storybook Interactions panel — and @storybook/addon-vitest
 * (run via `pnpm test:interaction`) — real play functions to drive.
 * ───────────────────────────────────────────────────────────────────────── */

export const FillAndSubmit: Story = {
	name: "Fill and submit",
	tags: ["!dev", "interaction"],
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>(
			formFixtures.byoSchema.data,
		);
		return (
			<NowSchemaForm
				schema={formFixtures.byoSchema.schema}
				ui={formFixtures.byoSchema.ui}
				data={data}
				onChange={(next) => setData(next)}
				onSubmit={onSubmit}
				submitLabel="Save"
			/>
		);
	},
	play: async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const user = userEvent.setup();

		// ── 1. Edit the title field (first text input in the form). ──────────
		// The FieldWrapper sets data-field on the wrapping div; query through it
		// to target the right input without relying on fragile DOM indices.
		const titleInput = canvasElement.querySelector(
			"[data-field='title'] input",
		) as HTMLInputElement;
		await expect(titleInput).toBeInTheDocument();
		await user.clear(titleInput);
		await user.type(titleInput, "Storybook plays well");
		await expect(titleInput).toHaveValue("Storybook plays well");

		// ── 2. Toggle the Published checkbox (starts checked per fixture). ────
		// BooleanWidget renders a Radix UI button[role=checkbox] labelled via
		// htmlFor — getByLabelText resolves it correctly.
		const published = canvas.getByLabelText(/Published/i);
		const wasChecked = published.getAttribute("aria-checked") === "true";
		await user.click(published);
		await expect(published).toHaveAttribute(
			"aria-checked",
			wasChecked ? "false" : "true",
		);

		// ── 3. Submit and confirm the action spy fired. ───────────────────────
		await user.click(canvas.getByRole("button", { name: /Save/i }));
		await expect(args.onSubmit).toHaveBeenCalled();
	},
};

/* ── Default — interaction test ────────────────────────────────────────────
 * Mirrors the Default demo story (sys_user full form). Edits a text field
 * and submits so the Interactions panel and vitest can verify the round-trip.
 * ───────────────────────────────────────────────────────────────────────── */

export const DefaultInteraction: Story = {
	name: "Default (interaction)",
	tags: ["!dev", "interaction"],
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>(
			sysUserFixture.data,
		);
		return (
			<NowSchemaForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				onSubmit={onSubmit}
				submitLabel="Save"
			/>
		);
	},
	play: async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const user = userEvent.setup();

		// ── 1. Edit the first_name field. ────────────────────────────────────
		// FieldWrapper marks every field's wrapper div with data-field="<name>".
		const firstNameInput = canvasElement.querySelector(
			"[data-field='first_name'] input",
		) as HTMLInputElement;
		await expect(firstNameInput).toBeInTheDocument();
		await user.clear(firstNameInput);
		await user.type(firstNameInput, "Jane");
		await expect(firstNameInput).toHaveValue("Jane");

		// ── 2. Submit and confirm the spy fired. ─────────────────────────────
		await user.click(canvas.getByRole("button", { name: /Save/i }));
		await expect(args.onSubmit).toHaveBeenCalled();
	},
};

/* ── Schema filtered — interaction test ────────────────────────────────────
 * Mirrors SchemaFiltered: selective mode renders only the 6 listed fields.
 * Asserts user_name is read-only and that unlisted fields are absent.
 * ───────────────────────────────────────────────────────────────────────── */

export const SchemaFilteredInteraction: Story = {
	name: "Schema filtered (interaction)",
	tags: ["!dev", "interaction"],
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>(
			sysUserFixture.data,
		);
		return (
			<NowSchemaForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				onSubmit={onSubmit}
				submitLabel="Save"
				selective
			>
				<NowSchemaField name="user_name" readOnly />
				<NowSchemaField name="first_name" />
				<NowSchemaField name="last_name" />
				<NowSchemaField name="email" />
				<NowSchemaField name="title" />
				<NowSchemaField name="department" />
			</NowSchemaForm>
		);
	},
	play: async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const user = userEvent.setup();

		// ── 1. user_name is read-only — its input carries the readonly attr. ──
		const userNameInput = canvasElement.querySelector(
			"[data-field='user_name'] input",
		) as HTMLInputElement;
		await expect(userNameInput).toBeInTheDocument();
		await expect(userNameInput).toHaveAttribute("readonly");

		// ── 2. Fields NOT in the selective list are absent from the DOM. ──────
		// `active` is in the full sysUser schema but not listed as a child.
		await expect(
			canvasElement.querySelector("[data-field='active']"),
		).toBeNull();

		// ── 3. Editable field — first_name accepts input. ────────────────────
		const firstNameInput = canvasElement.querySelector(
			"[data-field='first_name'] input",
		) as HTMLInputElement;
		await expect(firstNameInput).toBeInTheDocument();
		await user.clear(firstNameInput);
		await user.type(firstNameInput, "Jane");
		await expect(firstNameInput).toHaveValue("Jane");

		// ── 4. Submit. ────────────────────────────────────────────────────────
		await user.click(canvas.getByRole("button", { name: /Save/i }));
		await expect(args.onSubmit).toHaveBeenCalled();
	},
};

/* ── UI overrides — interaction test ───────────────────────────────────────
 * Mirrors UiOverrides: per-field placeholder / description / widget
 * overrides. Asserts each override is visible in the rendered DOM.
 * ───────────────────────────────────────────────────────────────────────── */

export const UiOverridesInteraction: Story = {
	name: "UI overrides (interaction)",
	tags: ["!dev", "interaction"],
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>(
			sysUserFixture.data,
		);
		return (
			<NowSchemaForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				onSubmit={onSubmit}
				submitLabel="Save"
			>
				<NowSchemaField name="user_name" placeholder="e.g. jackie.chan" />
				<NowSchemaField
					name="email"
					description="Where notifications are sent"
				/>
				<NowSchemaField name="notification" widget="radio" />
				<NowSchemaField name="active" />
			</NowSchemaForm>
		);
	},
	play: async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const user = userEvent.setup();

		// ── 1. Placeholder override on user_name. ────────────────────────────
		const userNameInput = canvasElement.querySelector(
			"[data-field='user_name'] input",
		) as HTMLInputElement;
		await expect(userNameInput).toBeInTheDocument();
		await expect(userNameInput).toHaveAttribute(
			"placeholder",
			"e.g. jackie.chan",
		);

		// ── 2. Description override on email activates a tooltip wrapper. ────
		// Hints render as Radix Tooltips (opened on hover, not inline text).
		// The TooltipTrigger asChild prop propagates data-state="closed" to the
		// field's wrapper div — check that attribute to confirm the tooltip is
		// wired up. Without the description override, the email field has no
		// data-state attribute at all.
		await expect(
			canvasElement.querySelector("[data-field='email']"),
		).toHaveAttribute("data-state", "closed");

		// ── 3. notification overridden to radio — radio buttons are rendered. ─
		// The default widget for a oneOf string is a <Select>; with widget="radio"
		// each option becomes a labelled Radix <button role="radio">.
		await expect(canvas.getByLabelText(/Disable/i)).toBeInTheDocument();
		await expect(canvas.getByLabelText(/Enable/i)).toBeInTheDocument();

		// ── 4. Submit. ────────────────────────────────────────────────────────
		await user.click(canvas.getByRole("button", { name: /Save/i }));
		await expect(args.onSubmit).toHaveBeenCalled();
	},
};

/* ── Custom render — interaction test ──────────────────────────────────────
 * Mirrors CustomRender: a NowSchemaField render escape hatch replaces the
 * default string widget for first_name with a custom <input>. Typing into
 * it updates the value via setValue.
 * ───────────────────────────────────────────────────────────────────────── */

export const CustomRenderInteraction: Story = {
	name: "Custom render (interaction)",
	tags: ["!dev", "interaction"],
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>(
			sysUserFixture.data,
		);
		return (
			<NowSchemaForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				onSubmit={onSubmit}
				submitLabel="Save"
			>
				<NowSchemaField
					name="first_name"
					render={({ value, setValue }) => (
						<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
							<label
								htmlFor="custom-first-name"
								style={{
									padding: "2px 8px",
									borderRadius: 12,
									background: "#dbeafe",
									color: "#1e3a8a",
									fontSize: 12,
									fontWeight: 600,
								}}
							>
								First name
							</label>
							<input
								id="custom-first-name"
								type="text"
								value={(value as string) ?? ""}
								onChange={(e) => setValue(e.target.value)}
								placeholder="edit first name…"
								style={{
									flex: 1,
									padding: "4px 8px",
									border: "1px solid #c0c7d0",
									borderRadius: 4,
									font: "inherit",
								}}
							/>
						</div>
					)}
				/>
			</NowSchemaForm>
		);
	},
	play: async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const user = userEvent.setup();

		// ── 1. Custom input is present and shows the fixture's initial value. ─
		const customInput = canvas.getByPlaceholderText(
			"edit first name…",
		) as HTMLInputElement;
		await expect(customInput).toBeInTheDocument();
		await expect(customInput).toHaveValue("Jackie");

		// ── 2. Typing updates the value through the setValue callback. ────────
		await user.clear(customInput);
		await user.type(customInput, "Jane");
		await expect(customInput).toHaveValue("Jane");

		// ── 3. Submit. ────────────────────────────────────────────────────────
		await user.click(canvas.getByRole("button", { name: /Save/i }));
		await expect(args.onSubmit).toHaveBeenCalled();
	},
};

/* ── Intercept submit — interaction test ───────────────────────────────────
 * Verifies the { data, preventDefault } signature that NowSchemaForm passes
 * to every onSubmit handler, enabling consumers to cancel the default save.
 * onSubmit comes from args so the play function (and vitest) can spy on it.
 * ───────────────────────────────────────────────────────────────────────── */

export const InterceptSubmitInteraction: Story = {
	name: "Intercept submit (interaction)",
	tags: ["!dev", "interaction"],
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>(
			sysUserFixture.data,
		);
		return (
			<NowSchemaForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				onSubmit={onSubmit}
				submitLabel="Save (intercepted)"
			/>
		);
	},
	play: async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const user = userEvent.setup();

		// Submitting fires args.onSubmit with { data, preventDefault }.
		// The consumer can call preventDefault() to cancel the default save;
		// we verify the function is supplied in the call signature.
		//
		// We inspect mock.calls directly rather than
		// toHaveBeenCalledWith(objectContaining({ preventDefault: any(Function) }))
		// because Storybook's instrumented matcher trips on `expect.any(Function)`
		// against an arrow function (no `.prototype`) in the browser runner.
		await user.click(
			canvas.getByRole("button", { name: /Save \(intercepted\)/i }),
		);
		await expect(args.onSubmit).toHaveBeenCalledTimes(1);
		const submitArg = (args.onSubmit as ReturnType<typeof fn>).mock
			.calls[0][0] as {
			data: Record<string, unknown>;
			preventDefault: unknown;
		};
		await expect(submitArg.data).toBeTruthy();
		await expect(typeof submitArg.preventDefault).toBe("function");
	},
};

/* ── Kitchen sink — interaction test ───────────────────────────────────────
 * Mirrors KitchenSink: exercises multiple widget types in one play function
 * to confirm each accepts and reflects user input.
 * ───────────────────────────────────────────────────────────────────────── */

export const KitchenSinkInteraction: Story = {
	name: "Kitchen sink (interaction)",
	tags: ["!dev", "interaction"],
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>(
			formFixtures.kitchenSink.data,
		);
		return (
			<NowSchemaForm
				schema={formFixtures.kitchenSink.schema}
				ui={formFixtures.kitchenSink.ui}
				data={data}
				onChange={(next) => setData(next)}
				onSubmit={onSubmit}
				submitLabel="Save"
			/>
		);
	},
	play: async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const user = userEvent.setup();

		// ── 1. Text input — short_description. ───────────────────────────────
		const shortDesc = canvasElement.querySelector(
			"[data-field='short_description'] input",
		) as HTMLInputElement;
		await expect(shortDesc).toBeInTheDocument();
		await user.clear(shortDesc);
		await user.type(shortDesc, "Keyboard down");
		await expect(shortDesc).toHaveValue("Keyboard down");

		// ── 2. Textarea — description. ────────────────────────────────────────
		const descArea = canvasElement.querySelector(
			"[data-field='description'] textarea",
		) as HTMLTextAreaElement;
		await expect(descArea).toBeInTheDocument();
		await user.clear(descArea);
		await user.type(descArea, "Keys are unresponsive");
		await expect(descArea).toHaveValue("Keys are unresponsive");

		// ── 3. Radio widget — priority (initial "2 - High"; switch to Critical). ─
		// RadioItem renders a Radix <button role="radio"> linked via htmlFor.
		const criticalRadio = canvas.getByLabelText("1 - Critical");
		await user.click(criticalRadio);
		await expect(criticalRadio).toHaveAttribute("aria-checked", "true");

		// ── 4. Boolean widget — active checkbox (Radix button[role=checkbox]). ─
		const activeCheckbox = canvas.getByLabelText(/Active/i);
		const wasChecked = activeCheckbox.getAttribute("aria-checked") === "true";
		await user.click(activeCheckbox);
		await expect(activeCheckbox).toHaveAttribute(
			"aria-checked",
			wasChecked ? "false" : "true",
		);

		// ── 5. Number input — risk_score. ────────────────────────────────────
		const riskInput = canvasElement.querySelector(
			"[data-field='risk_score'] input",
		) as HTMLInputElement;
		await expect(riskInput).toBeInTheDocument();
		await user.clear(riskInput);
		await user.type(riskInput, "42");
		await expect(riskInput).toHaveValue(42);

		// ── 6. Submit. ────────────────────────────────────────────────────────
		await user.click(canvas.getByRole("button", { name: /Save/i }));
		await expect(args.onSubmit).toHaveBeenCalled();
	},
};

/* ── Empty — interaction test ───────────────────────────────────────────────
 * Mirrors Empty: a blank schema renders no field widgets and no submit
 * button. Verifies no crash and an empty form container.
 * ───────────────────────────────────────────────────────────────────────── */

export const EmptyInteraction: Story = {
	name: "Empty (interaction)",
	tags: ["!dev", "interaction"],
	render: () => {
		const [data, setData] = useState<Record<string, unknown>>({});
		return (
			<NowSchemaForm
				schema={formFixtures.empty.schema}
				ui={formFixtures.empty.ui}
				data={data}
				onChange={(next) => setData(next)}
			/>
		);
	},
	play: async ({ canvasElement }) => {
		// A blank schema produces no field widgets — querySelectorAll returns
		// an empty NodeList. The form should render without throwing.
		await expect(canvasElement.querySelectorAll("[data-field]")).toHaveLength(
			0,
		);
	},
};
