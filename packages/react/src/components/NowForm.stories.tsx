import type { Meta, StoryObj } from "@storybook/react";
import type { JSONSchema7 } from "json-schema";
import { useState } from "react";
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { formFixtures, sysUserFixture } from "../stories/fixtures";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { NowField } from "./NowField";
import type { NowFormProps, NowFormSubmitEvent } from "./NowForm";
import { NowForm } from "./NowForm";

// `onSubmit` here is a Storybook arg, not a real `NowForm` prop (that's
// `actions.submit.onSubmit` now) — kept as its own synthetic arg so every
// story's `fn()` spy plumbing stays untouched; each `render` wires it through
// via `actions={{ submit: { onSubmit } }}`.
type SchemaFormArgs = Extract<NowFormProps, { schema: JSONSchema7 }> & {
	onSubmit?: (event: NowFormSubmitEvent) => void | Promise<void>;
};

const meta = {
	title: "NowForm",
	component: NowForm,
	parameters: { layout: "padded" },
	argTypes: { onSubmit: { action: "submitted" } },
	// `fn()` makes onSubmit a spy so play functions can assert on it.
	// Storybook resets it before each story.
	args: { onSubmit: fn() },
} satisfies Meta<SchemaFormArgs>;

export default meta;
type Story = StoryObj<SchemaFormArgs>;

const availableImports = baseAvailableImports();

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
			<NowForm table="sys_user" sysId="62826bf03710200044e0bfc8bcbe5df1" />
		) : (
			<NowForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				actions={{ submit: { onSubmit, label: "Save" } }}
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
import { NowForm } from "@servicenow/react-components";

export default function Story() {
  return (
    <NowForm table="sys_user" sysId="62826bf03710200044e0bfc8bcbe5df1" />
  );
}
`.trim();

const schemaSnippet = `
// Schema mode (BYO) — supply schema + data directly, no live instance required.

import React, { useState } from "react";
import { NowForm } from "@servicenow/react-components";
import { schema, ui, initialData } from "story:preset";

export default function Story() {
  const [data, setData] = useState(initialData);
  return (
    <NowForm
      schema={schema}
      ui={ui}
      data={data}
      onChange={setData}
      actions={{ submit: { label: "Save" } }}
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
 * 2. Schema filtered — selective render with NowField children
 * ───────────────────────────────────────────────────────────────────────── */

export const SchemaFiltered: Story = {
	name: "Schema filtered",
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>(
			sysUserFixture.data,
		);
		return (
			<NowForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				actions={{ submit: { onSubmit, label: "Save" } }}
				selective
			>
				<NowField name="user_name" readOnly />
				<NowField name="first_name" />
				<NowField name="last_name" />
				<NowField name="email" />
				<NowField name="title" />
				<NowField name="department" />
			</NowForm>
		);
	},
};

makeLiveEditStory(SchemaFiltered, {
	availableImports: sysUserImports,
	code: `
import React, { useState } from "react";
import { NowForm, NowField } from "@servicenow/react-components";
import { schema, ui, initialData } from "story:preset";

export default function Story() {
  const [data, setData] = useState(initialData);
  return (
    <NowForm
      schema={schema}
      ui={ui}
      data={data}
      onChange={setData}
      selective
    >
      <NowField name="user_name" readOnly />
      <NowField name="first_name" />
      <NowField name="last_name" />
      <NowField name="email" />
      <NowField name="title" />
      <NowField name="department" />
    </NowForm>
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
			<NowForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				actions={{ submit: { onSubmit, label: "Save" } }}
			>
				<NowField name="user_name" placeholder="e.g. john.doe" />
				<NowField name="email" description="Where notifications are sent" />
				<NowField name="notification" widget="radio" />
				<NowField name="active" />
			</NowForm>
		);
	},
};

makeLiveEditStory(UiOverrides, {
	availableImports: sysUserImports,
	code: `
import React, { useState } from "react";
import { NowForm, NowField } from "@servicenow/react-components";
import { schema, ui, initialData } from "story:preset";

export default function Story() {
  const [data, setData] = useState(initialData);
  return (
    <NowForm
      schema={schema}
      ui={ui}
      data={data}
      onChange={setData}
    >
      <NowField name="user_name" placeholder="e.g. john.doe" />
      <NowField name="email" description="Where notifications are sent" />
      <NowField name="notification" widget="radio" />
      <NowField name="active" />
    </NowForm>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * 4. Custom render — NowField render escape hatch
 * ───────────────────────────────────────────────────────────────────────── */

export const CustomRender: Story = {
	name: "Custom render",
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>(
			sysUserFixture.data,
		);
		return (
			<NowForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				actions={{ submit: { onSubmit, label: "Save" } }}
			>
				<NowField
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
			</NowForm>
		);
	},
};

makeLiveEditStory(CustomRender, {
	availableImports: sysUserImports,
	code: `
import React, { useState } from "react";
import { NowForm, NowField } from "@servicenow/react-components";
import { schema, ui, initialData } from "story:preset";

export default function Story() {
  const [data, setData] = useState(initialData);
  return (
    <NowForm
      schema={schema}
      ui={ui}
      data={data}
      onChange={setData}
    >
      <NowField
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
    </NowForm>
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
			<NowForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				actions={{
					submit: {
						label: "Save (intercepted)",
						onSubmit: async ({
							data: d,
							preventDefault,
							validateField,
							validateForm,
							setFieldErrors,
							setFormMessages,
						}) => {
							console.log("[story] consumer intercepted submit:", d);

							// 1. Reuse the engine to check one field, then layer a check the
							//    schema can't express (a "reserved" user_name) on top of it.
							const userNameErrors = await validateField("user_name");
							if (userNameErrors.length || d.user_name === "admin") {
								setFieldErrors({
									user_name: userNameErrors.length
										? userNameErrors
										: ["That user ID is reserved"],
								});
								preventDefault();
								return;
							}

							// 2. Or run the whole form through the engine and layer a
							//    cross-field business rule the schema can't express on top
							//    of its rollup (built-in validation already passed by the
							//    time onSubmit runs, so `result` alone is always valid here —
							//    this is what makes combining it with your own check useful).
							const result = await validateForm();
							const messages = [...result.formMessages];
							if (d.locked_out && d.active) {
								messages.push({
									message: "A locked-out user cannot also be marked Active",
									level: "negative",
								});
							}
							if (messages.length > 0) {
								setFormMessages(messages);
								preventDefault();
								return;
							}

							// Both checks passed — this is where the form's default save
							// would normally run. Schema mode has no default save, so show
							// something to prove the submit actually went through.
							alert(`Saved — submitted:\n${JSON.stringify(d, null, 2)}`);
						},
					},
				}}
			/>
		);
	},
};

makeLiveEditStory(InterceptSubmit, {
	availableImports: sysUserImports,
	code: `
import React, { useState } from "react";
import { NowForm } from "@servicenow/react-components";
import { schema, ui, initialData } from "story:preset";

// actions.submit.onSubmit receives { data, preventDefault, validateField,
// validateForm, setFieldErrors, setFormMessages }.
//
//   1. Your handler runs first (awaited if async).
//   2. The default save runs AFTER — UNLESS you call preventDefault().
//
// validateField/validateForm let you reuse the same engine that powers the
// form's built-in validation; setFieldErrors/setFormMessages push results
// into the form's own error UI. Try setting user_name to "admin" (reserved),
// or checking both Locked out and Active, and clicking Save to see each
// path fire.

export default function Story() {
  const [data, setData] = useState(initialData);
  return (
    <NowForm
      schema={schema}
      ui={ui}
      data={data}
      onChange={setData}
      actions={{
        submit: {
          label: 'Save (intercepted)',
          onSubmit: async ({
            data,
            preventDefault,
            validateField,
            validateForm,
            setFieldErrors,
            setFormMessages,
          }) => {
            console.log('[story] intercepted submit:', data);

            // 1. Reuse the engine to check one field, then layer a check the
            //    schema can't express (a "reserved" user_name) on top of it.
            const userNameErrors = await validateField('user_name');
            if (userNameErrors.length || data.user_name === 'admin') {
              setFieldErrors({
                user_name: userNameErrors.length
                  ? userNameErrors
                  : ['That user ID is reserved'],
              });
              preventDefault();
              return;
            }

            // 2. Or run the whole form through the engine and layer a
            //    cross-field business rule the schema can't express on top of
            //    its rollup (built-in validation already passed by the time
            //    onSubmit runs, so the result alone is always valid here — this
            //    is what makes combining it with your own check useful).
            const result = await validateForm();
            const messages = [...result.formMessages];
            if (data.locked_out && data.active) {
              messages.push({
                message: 'A locked-out user cannot also be marked Active',
                level: 'negative',
              });
            }
            if (messages.length > 0) {
              setFormMessages(messages);
              preventDefault();
              return;
            }

            // Both checks passed — this is where the form's default save would
            // normally run. Schema mode has no default save, so show something
            // to prove the submit actually went through.
            alert(\`Saved — submitted:\\n\${JSON.stringify(data, null, 2)}\`);
          },
        },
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
			<NowForm
				schema={formFixtures.byoSchema.schema}
				ui={formFixtures.byoSchema.ui}
				data={data}
				onChange={(next) => setData(next)}
				actions={{ submit: { onSubmit, label: "Save" } }}
			/>
		);
	},
};

makeLiveEditStory(BYOSchema, {
	availableImports,
	code: `
import React, { useState } from "react";
import { NowForm } from "@servicenow/react-components";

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
    <NowForm
      schema={schema}
      ui={ui}
      data={data}
      onChange={setData}
      actions={{ submit: { label: "Save" } }}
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
			<NowForm
				schema={formFixtures.kitchenSink.schema}
				ui={formFixtures.kitchenSink.ui}
				data={data}
				onChange={(next) => setData(next)}
				actions={{ submit: { onSubmit, label: "Save" } }}
			/>
		);
	},
};

makeLiveEditStory(KitchenSink, {
	availableImports,
	code: `
import React, { useState } from "react";
import { NowForm } from "@servicenow/react-components";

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
    <NowForm
      schema={schema}
      ui={ui}
      data={data}
      onChange={setData}
      actions={{ submit: { label: "Save" } }}
    />
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * 8. Custom validate — one field per widget type in
 * packages/react/src/widgets/, each driven entirely by a field-level
 * `validate` function rather than JSON-Schema constraints. Every validator calls
 * `preventDefault()` to own its field's error message outright. Submit with
 * the seeded (invalid) data to see every control's custom error fire at
 * once, then fix a field to watch it clear.
 * ───────────────────────────────────────────────────────────────────────── */

const allTypesSchema: JSONSchema7 = {
	type: "object",
	required: ["short_description", "state", "urgency"],
	properties: {
		short_description: { type: "string", title: "Short description" }, // String
		email: { type: "string", format: "email", title: "Email" }, // Email
		priority_count: {
			type: "integer",
			title: "Priority",
			minimum: 1,
			maximum: 5,
		}, // Number
		state: {
			type: "string",
			title: "State",
			oneOf: [
				{ const: "1", title: "New" },
				{ const: "2", title: "Open" },
			],
		}, // Select
		urgency: {
			type: "string",
			title: "Urgency",
			oneOf: [
				{ const: "1", title: "High" },
				{ const: "2", title: "Low" },
			],
		}, // Radio
		active: { type: "boolean", title: "Active" }, // Boolean
		description: { type: "string", title: "Description" }, // Textarea
		mobile_phone: { type: "string", title: "Mobile phone" }, // String (plain fallback)
		homepage: { type: "string", format: "uri", title: "Homepage" }, // Url
		start_date: { type: "string", format: "date", title: "Start date" }, // Date
		reminder_at: {
			type: "string",
			format: "date-time",
			title: "Reminder at",
		}, // DateTime
		access_code: { type: "string", title: "Access code" }, // Password
		assigned_to: {
			type: "string",
			title: "Assigned to",
			"x-snc-reference": { table: "sys_user", displayField: "name" },
		} as JSONSchema7, // Reference
	},
};

const allTypesUi = {
	fields: {
		urgency: { "ui:widget": "radio" },
		description: { "ui:widget": "textarea" },
		access_code: { "ui:widget": "password" },
	},
};

// Shared shape for every validator below — each takes the field's current
// value and calls `preventDefault()` to own the error message outright.
type ValidateArgs = { value: unknown; preventDefault: () => void };

const requiredValidate = ({ value, preventDefault }: ValidateArgs) => {
	preventDefault();
	return String(value ?? "").trim() === "" ? "This field is required" : null;
};

const emailValidate = ({ value, preventDefault }: ValidateArgs) => {
	preventDefault();
	if (!value) return null;
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))
		? null
		: "Enter a valid email address";
};

const priorityValidate = ({ value, preventDefault }: ValidateArgs) => {
	preventDefault();
	if (!value && value !== 0) return null;
	const n = Number(value);
	if (Number.isNaN(n)) return "Enter a valid number";
	return n >= 1 && n <= 5 ? null : "Must be between 1 and 5";
};

// active is a checkbox with no natural schema constraint, so this validator
// is the only thing that can force its error state — exercising the
// checkbox invalid path.
const activeValidate = ({ value, preventDefault }: ValidateArgs) => {
	preventDefault();
	return value === true ? null : "Must be enabled";
};

const descriptionValidate = ({ value, preventDefault }: ValidateArgs) => {
	preventDefault();
	if (!value) return null;
	return String(value).length >= 10 ? null : "Must be at least 10 characters";
};

const mobilePhoneValidate = ({ value, preventDefault }: ValidateArgs) => {
	preventDefault();
	return /^[\d\s\-+().]*$/.test(String(value ?? "")) ? null : "Invalid number";
};

const homepageValidate = ({ value, preventDefault }: ValidateArgs) => {
	preventDefault();
	if (!value) return null;
	return /^\S+:\S+/.test(String(value)) ? null : "Enter a valid URL";
};

const dateValidate = ({ value, preventDefault }: ValidateArgs) => {
	preventDefault();
	if (!value) return null;
	return /^\d{4}-\d{2}-\d{2}$/.test(String(value))
		? null
		: "Enter a valid date";
};

const dateTimeValidate = ({ value, preventDefault }: ValidateArgs) => {
	preventDefault();
	if (!value) return null;
	return /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(String(value))
		? null
		: "Enter a valid date and time";
};

const accessCodeValidate = ({ value, preventDefault }: ValidateArgs) => {
	preventDefault();
	if (!value) return null;
	return String(value).length >= 8 ? null : "Must be at least 8 characters";
};

export const CustomValidate: Story = {
	name: "Validation",
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>({
			short_description: "", // required → mandatory
			email: "bad", // bad email
			priority_count: "9", // > max
			state: "", // required select → mandatory
			urgency: "", // required radio → mandatory
			active: false, // forced error via field validator
			description: "short", // < 10 chars
			mobile_phone: "abc", // not digits/punctuation
			homepage: "notaurl", // bad url
			start_date: "13/45/2026", // bad date
			reminder_at: "not-a-datetime", // bad date-time
			access_code: "123", // < 8 chars
			assigned_to: "", // nothing selected
		});
		return (
			<NowForm
				schema={allTypesSchema}
				ui={allTypesUi}
				data={data}
				onChange={(next) => setData(next)}
				actions={{
					submit: {
						onSubmit: async (e) => {
							await onSubmit(e);
							alert("All fields valid — submitted!");
						},
					},
				}}
			>
				<NowField name="short_description" validate={requiredValidate} />
				<NowField name="email" validate={emailValidate} />
				<NowField name="priority_count" validate={priorityValidate} />
				<NowField name="state" validate={requiredValidate} />
				<NowField name="urgency" validate={requiredValidate} />
				<NowField name="active" validate={activeValidate} />
				<NowField name="description" validate={descriptionValidate} />
				<NowField name="mobile_phone" validate={mobilePhoneValidate} />
				<NowField name="homepage" validate={homepageValidate} />
				<NowField name="start_date" validate={dateValidate} />
				<NowField name="reminder_at" validate={dateTimeValidate} />
				<NowField name="access_code" validate={accessCodeValidate} />
			</NowForm>
		);
	},
};

makeLiveEditStory(CustomValidate, {
	availableImports,
	code: `
import React, { useState } from "react";
import { NowForm, NowField } from "@servicenow/react-components";

// Custom validators — each takes { value, data, preventDefault }.
// Calling preventDefault() makes this validator's return value authoritative
// for the field, discarding whatever the built-in JSON-Schema check found.
const requiredValidate = ({ value, preventDefault }) => {
  preventDefault();
  return String(value ?? '').trim() === '' ? 'This field is required' : null;
};
const emailValidate = ({ value, preventDefault }) => {
  preventDefault();
  if (!value) return null;
  return /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(String(value))
    ? null
    : 'Enter a valid email address';
};
const priorityValidate = ({ value, preventDefault }) => {
  preventDefault();
  if (!value && value !== 0) return null;
  const n = Number(value);
  if (Number.isNaN(n)) return 'Enter a valid number';
  return n >= 1 && n <= 5 ? null : 'Must be between 1 and 5';
};
// Boolean fields have no natural schema constraint — validate is the only
// way to force an error state on a checkbox.
const activeValidate = ({ value, preventDefault }) => {
  preventDefault();
  return value === true ? null : 'Must be enabled';
};
const dateValidate = ({ value, preventDefault }) => {
  preventDefault();
  if (!value) return null;
  return /^\\d{4}-\\d{2}-\\d{2}$/.test(String(value)) ? null : 'Enter a valid date';
};

const schema = {
  type: 'object',
  required: ['short_description', 'state'],
  properties: {
    short_description: { type: 'string', title: 'Short description' },
    email: { type: 'string', format: 'email', title: 'Email' },
    priority_count: { type: 'integer', title: 'Priority', minimum: 1, maximum: 5 },
    state: {
      type: 'string', title: 'State',
      oneOf: [{ const: '1', title: 'New' }, { const: '2', title: 'Open' }],
    },
    active: { type: 'boolean', title: 'Active' },
    start_date: { type: 'string', format: 'date', title: 'Start date' },
  },
};

export default function Story() {
  const [data, setData] = useState({
    short_description: '',
    email: 'bad',
    priority_count: '9',
    state: '',
    active: false,
    start_date: '13/45/2026',
  });
  return (
    <NowForm
      schema={schema}
      data={data}
      onChange={setData}
      actions={{
        submit: {
          label: 'Save',
          onSubmit: ({ data }) =>
            alert('All fields valid — submitted:\\n' + JSON.stringify(data, null, 2)),
        },
      }}
    >
      <NowField name="short_description" validate={requiredValidate} />
      <NowField name="email" validate={emailValidate} />
      <NowField name="priority_count" validate={priorityValidate} />
      <NowField name="state" validate={requiredValidate} />
      <NowField name="active" validate={activeValidate} />
      <NowField name="start_date" validate={dateValidate} />
    </NowForm>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * 9. Empty — blank schema; full schema shown in editor. Kept last so the
 * sidebar always ends on the "start from scratch" baseline.
 * ───────────────────────────────────────────────────────────────────────── */

export const Empty: Story = {
	name: "Empty (start from scratch)",
	render: () => {
		const [data, setData] = useState<Record<string, unknown>>({});
		return (
			<NowForm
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
import { NowForm } from "@servicenow/react-components";

const schema = { type: "object", properties: {} };
const ui = { fields: {} };

export default function Story() {
  const [data, setData] = useState({});
  return (
    <NowForm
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
			<NowForm
				schema={formFixtures.byoSchema.schema}
				ui={formFixtures.byoSchema.ui}
				data={data}
				onChange={(next) => setData(next)}
				actions={{ submit: { onSubmit, label: "Save" } }}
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
			<NowForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				actions={{ submit: { onSubmit, label: "Save" } }}
			/>
		);
	},
	play: async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const user = userEvent.setup();

		// ── 1. Edit the first_name field. ────────────────────────────────────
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
			<NowForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				actions={{ submit: { onSubmit, label: "Save" } }}
				selective
			>
				<NowField name="user_name" readOnly />
				<NowField name="first_name" />
				<NowField name="last_name" />
				<NowField name="email" />
				<NowField name="title" />
				<NowField name="department" />
			</NowForm>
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
			<NowForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				actions={{ submit: { onSubmit, label: "Save" } }}
			>
				<NowField name="user_name" placeholder="e.g. john.doe" />
				<NowField name="email" description="Where notifications are sent" />
				<NowField name="notification" widget="radio" />
				<NowField name="active" />
			</NowForm>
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
		await expect(userNameInput).toHaveAttribute("placeholder", "e.g. john.doe");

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
 * Mirrors CustomRender: a NowField render escape hatch replaces the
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
			<NowForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				actions={{ submit: { onSubmit, label: "Save" } }}
			>
				<NowField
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
			</NowForm>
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
		await expect(customInput).toHaveValue("John");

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
 * Mirrors InterceptSubmit's real onSubmit handler (not just the args spy),
 * exercising the validation-engine APIs it's built on:
 *   - validateField + setFieldErrors, layering a custom "reserved" check
 *     on top of the engine's per-field result.
 *   - validateForm + setFormMessages, layering a cross-field business rule
 *     on top of the engine's aggregate rollup.
 * onSubmit still comes from args (called first) so the play function can
 * also assert on the plain call-count/shape contract.
 * ───────────────────────────────────────────────────────────────────────── */

export const InterceptSubmitInteraction: Story = {
	name: "Intercept submit (interaction)",
	tags: ["!dev", "interaction"],
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>(
			sysUserFixture.data,
		);
		return (
			<NowForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				actions={{
					submit: {
						label: "Save (intercepted)",
						onSubmit: async (e) => {
							await onSubmit(e);
							const {
								data: d,
								preventDefault,
								validateField,
								validateForm,
								setFieldErrors,
								setFormMessages,
							} = e;

							const userNameErrors = await validateField("user_name");
							if (userNameErrors.length || d.user_name === "admin") {
								setFieldErrors({
									user_name: userNameErrors.length
										? userNameErrors
										: ["That user ID is reserved"],
								});
								preventDefault();
								return;
							}

							const result = await validateForm();
							const messages = [...result.formMessages];
							if (d.locked_out && d.active) {
								messages.push({
									message: "A locked-out user cannot also be marked Active",
									level: "negative",
								});
							}
							if (messages.length > 0) {
								setFormMessages(messages);
								preventDefault();
							}
						},
					},
				}}
			/>
		);
	},
	play: async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const user = userEvent.setup();
		const saveButton = () =>
			canvas.getByRole("button", { name: /Save \(intercepted\)/i });

		// ── 1. A reserved user_name is rejected via validateField + setFieldErrors. ──
		const userName = canvasElement.querySelector(
			"[data-field='user_name'] input",
		) as HTMLInputElement;
		await user.clear(userName);
		await user.type(userName, "admin");
		await user.click(saveButton());
		await expect(
			canvas.getByText("That user ID is reserved"),
		).toBeInTheDocument();

		// ── 2. Locked out + Active together fail the custom validateForm check. ──
		await user.clear(userName);
		await user.type(userName, "jane.doe");
		await user.click(canvas.getByRole("checkbox", { name: /Locked out/i }));
		await user.click(saveButton());
		await expect(
			canvas.getByText("A locked-out user cannot also be marked Active"),
		).toBeInTheDocument();

		// ── 3. Fix both checks → the consumer's onSubmit runs clean. ─────────────
		await user.click(canvas.getByRole("checkbox", { name: /Locked out/i }));
		await user.click(saveButton());
		await expect(
			canvas.queryByText("That user ID is reserved"),
		).not.toBeInTheDocument();
		await expect(
			canvas.queryByText("A locked-out user cannot also be marked Active"),
		).not.toBeInTheDocument();
		await expect(args.onSubmit).toHaveBeenCalledTimes(3);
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
			<NowForm
				schema={formFixtures.kitchenSink.schema}
				ui={formFixtures.kitchenSink.ui}
				data={data}
				onChange={(next) => setData(next)}
				actions={{ submit: { onSubmit, label: "Save" } }}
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
		// RadioGroupItem renders a Radix <button role="radio"> linked via htmlFor.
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
			<NowForm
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

/* ─── validation across every control type (interaction) ──────────────────── */
// Reuses allTypesSchema/allTypesUi and the validate* functions defined above,
// next to the visible "Custom validate" demo story.

export const ValidationAllTypesInteraction: Story = {
	name: "Validation — all control types (interaction)",
	tags: ["!dev", "interaction"],
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>({
			short_description: "", // required → mandatory
			email: "bad", // bad email
			priority_count: "9", // > max
			state: "", // required select → mandatory
			urgency: "", // required radio → mandatory
			active: false, // forced error via field validator
			description: "short", // < 10 chars
			mobile_phone: "abc", // not digits/punctuation
			homepage: "notaurl", // bad url
			start_date: "13/45/2026", // bad date
			reminder_at: "not-a-datetime", // bad date-time
			access_code: "123", // < 8 chars
			// Valid from the start: a Reference field renders as a static,
			// non-interactive display in schema mode (no live `table`), so a real
			// user has no way to fix it here — its invalid-state rendering is
			// covered separately in Reference.test.tsx. Keeping it valid lets this
			// story's "fix everything" sequence below actually reach zero errors.
			assigned_to: "62826bf03710200044e0bfc8bcbe5df1",
		});
		return (
			<NowForm
				schema={allTypesSchema}
				ui={allTypesUi}
				data={data}
				onChange={(next) => setData(next)}
				actions={{ submit: { onSubmit, label: "Save" } }}
			>
				<NowField name="short_description" validate={requiredValidate} />
				<NowField name="email" validate={emailValidate} />
				<NowField name="priority_count" validate={priorityValidate} />
				<NowField name="state" validate={requiredValidate} />
				<NowField name="urgency" validate={requiredValidate} />
				<NowField name="active" validate={activeValidate} />
				<NowField name="description" validate={descriptionValidate} />
				<NowField name="mobile_phone" validate={mobilePhoneValidate} />
				<NowField name="homepage" validate={homepageValidate} />
				<NowField name="start_date" validate={dateValidate} />
				<NowField name="reminder_at" validate={dateTimeValidate} />
				<NowField name="access_code" validate={accessCodeValidate} />
			</NowForm>
		);
	},
	play: async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const user = userEvent.setup();

		await user.click(canvas.getByRole("button", { name: /save/i }));

		// ── Each control's own custom validator fires its message. ───────────
		await canvas.findByText("Enter a valid email address");
		await expect(canvas.getAllByText("This field is required").length).toBe(3);
		await expect(
			canvas.getByText("Must be between 1 and 5"),
		).toBeInTheDocument();
		await expect(canvas.getByText("Must be enabled")).toBeInTheDocument();
		await expect(
			canvas.getByText("Must be at least 10 characters"),
		).toBeInTheDocument();
		await expect(canvas.getByText("Invalid number")).toBeInTheDocument();
		await expect(canvas.getByText("Enter a valid URL")).toBeInTheDocument();
		await expect(canvas.getByText("Enter a valid date")).toBeInTheDocument();
		await expect(
			canvas.getByText("Enter a valid date and time"),
		).toBeInTheDocument();
		await expect(
			canvas.getByText("Must be at least 8 characters"),
		).toBeInTheDocument();

		// ── Every control primitive reflects the invalid state. ──────────────
		await expect(
			canvasElement.querySelector(
				'[data-field="short_description"] .ds-input[aria-invalid="true"]',
			),
		).toBeInTheDocument();
		await expect(
			canvasElement.querySelector(
				'[data-field="description"] .ds-textarea[aria-invalid="true"]',
			),
		).toBeInTheDocument();
		await expect(
			canvasElement.querySelector(
				'[data-field="state"] .ds-select-trigger[aria-invalid="true"]',
			),
		).toBeInTheDocument();
		await expect(
			canvasElement.querySelector(
				'[data-field="urgency"] .ds-radio-group[aria-invalid="true"]',
			),
		).toBeInTheDocument();
		await expect(
			canvasElement.querySelector(
				'[data-field="active"] .ds-checkbox[aria-invalid="true"]',
			),
		).toBeInTheDocument();
		await expect(
			canvasElement.querySelector(
				'[data-field="start_date"] .ds-input[aria-invalid="true"]',
			),
		).toBeInTheDocument();
		await expect(
			canvasElement.querySelector(
				'[data-field="reminder_at"] .ds-input[aria-invalid="true"]',
			),
		).toBeInTheDocument();
		await expect(
			canvasElement.querySelector(
				'[data-field="access_code"] .ds-input[aria-invalid="true"]',
			),
		).toBeInTheDocument();
		// ── Aggregate summary shows and submit is blocked. ───────────────────
		await expect(
			canvas.getByText(/mandatory fields are not filled in/i),
		).toBeInTheDocument();
		await expect(
			canvas.getByText(/fields contain errors/i),
		).toBeInTheDocument();
		await expect(args.onSubmit).not.toHaveBeenCalled();

		// ── Fixing just one of many invalid fields keeps the summary up — it
		//    only clears once every field-level error has resolved. ──────────
		const emailInput = canvasElement.querySelector(
			"[data-field='email'] input",
		) as HTMLInputElement;
		await user.clear(emailInput);
		await user.type(emailInput, "user@example.com");
		await waitFor(() =>
			expect(
				canvas.queryByText("Enter a valid email address"),
			).not.toBeInTheDocument(),
		);
		await expect(
			canvas.getByText(/mandatory fields are not filled in/i),
		).toBeInTheDocument();
		await expect(
			canvas.getByText(/fields contain errors/i),
		).toBeInTheDocument();
		await expect(args.onSubmit).not.toHaveBeenCalled();

		// ── Fix every remaining invalid field — once the last one clears, the
		//    summary should disappear entirely and the form becomes submittable. ──
		const shortDescInput = canvasElement.querySelector(
			"[data-field='short_description'] input",
		) as HTMLInputElement;
		await user.clear(shortDescInput);
		await user.type(shortDescInput, "Printer down");

		const priorityInput = canvasElement.querySelector(
			"[data-field='priority_count'] input",
		) as HTMLInputElement;
		await user.clear(priorityInput);
		await user.type(priorityInput, "3");

		const stateTrigger = canvasElement.querySelector(
			"[data-field='state'] .ds-select-trigger",
		) as HTMLElement;
		await user.click(stateTrigger);
		await user.click(await screen.findByRole("option", { name: "Open" }));

		await user.click(canvas.getByLabelText("Low"));

		await user.click(canvas.getByLabelText(/Active/i));

		const descArea = canvasElement.querySelector(
			"[data-field='description'] textarea",
		) as HTMLTextAreaElement;
		await user.clear(descArea);
		await user.type(descArea, "A description that is long enough.");

		const phoneInput = canvasElement.querySelector(
			"[data-field='mobile_phone'] input",
		) as HTMLInputElement;
		await user.clear(phoneInput);
		await user.type(phoneInput, "555-1234");

		const homepageInput = canvasElement.querySelector(
			"[data-field='homepage'] input",
		) as HTMLInputElement;
		await user.clear(homepageInput);
		await user.type(homepageInput, "https://example.com");

		const startDateInput = canvasElement.querySelector(
			"[data-field='start_date'] input",
		) as HTMLInputElement;
		await user.clear(startDateInput);
		await user.type(startDateInput, "2026-07-01");

		const reminderInput = canvasElement.querySelector(
			"[data-field='reminder_at'] input",
		) as HTMLInputElement;
		await user.clear(reminderInput);
		await user.type(reminderInput, "2026-07-01T10:00");

		const accessCodeInput = canvasElement.querySelector(
			"[data-field='access_code'] input",
		) as HTMLInputElement;
		await user.clear(accessCodeInput);
		await user.type(accessCodeInput, "supersecret123");

		await waitFor(() =>
			expect(
				canvas.queryByText("This field is required"),
			).not.toBeInTheDocument(),
		);
		await expect(
			canvas.queryByText("Must be between 1 and 5"),
		).not.toBeInTheDocument();
		await expect(canvas.queryByText("Must be enabled")).not.toBeInTheDocument();
		await expect(
			canvas.queryByText("Must be at least 10 characters"),
		).not.toBeInTheDocument();
		await expect(canvas.queryByText("Invalid number")).not.toBeInTheDocument();
		await expect(
			canvas.queryByText("Enter a valid URL"),
		).not.toBeInTheDocument();
		await expect(
			canvas.queryByText("Enter a valid date"),
		).not.toBeInTheDocument();
		await expect(
			canvas.queryByText("Enter a valid date and time"),
		).not.toBeInTheDocument();
		await expect(
			canvas.queryByText("Must be at least 8 characters"),
		).not.toBeInTheDocument();

		// Every field is valid now — the summary banner is fully gone.
		await expect(
			canvas.queryByText(/mandatory fields are not filled in/i),
		).not.toBeInTheDocument();
		await expect(
			canvas.queryByText(/fields contain errors/i),
		).not.toBeInTheDocument();

		// Submitting now succeeds.
		await user.click(canvas.getByRole("button", { name: /save/i }));
		await waitFor(() => expect(args.onSubmit).toHaveBeenCalled());
	},
};

export const ValidationAllTypesPassInteraction: Story = {
	name: "Validation — all control types, valid (interaction)",
	tags: ["!dev", "interaction"],
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>({
			short_description: "Printer down",
			email: "user@example.com",
			priority_count: "3",
			state: "1",
			urgency: "2",
			active: true,
			description: "A description that is long enough.",
			mobile_phone: "555-1234",
			homepage: "https://example.com",
			start_date: "2026-07-01",
			reminder_at: "2026-07-01T10:00",
			access_code: "supersecret123",
			assigned_to: "62826bf03710200044e0bfc8bcbe5df1",
		});
		return (
			<NowForm
				schema={allTypesSchema}
				ui={allTypesUi}
				data={data}
				onChange={(next) => setData(next)}
				actions={{ submit: { onSubmit, label: "Save" } }}
			>
				<NowField name="short_description" validate={requiredValidate} />
				<NowField name="email" validate={emailValidate} />
				<NowField name="priority_count" validate={priorityValidate} />
				<NowField name="state" validate={requiredValidate} />
				<NowField name="urgency" validate={requiredValidate} />
				<NowField name="active" validate={activeValidate} />
				<NowField name="description" validate={descriptionValidate} />
				<NowField name="mobile_phone" validate={mobilePhoneValidate} />
				<NowField name="homepage" validate={homepageValidate} />
				<NowField name="start_date" validate={dateValidate} />
				<NowField name="reminder_at" validate={dateTimeValidate} />
				<NowField name="access_code" validate={accessCodeValidate} />
			</NowForm>
		);
	},
	play: async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const user = userEvent.setup();
		await user.click(canvas.getByRole("button", { name: /save/i }));
		// Everything valid → onSubmit runs, no errors rendered.
		await waitFor(() => expect(args.onSubmit).toHaveBeenCalled());
		await expect(
			canvasElement.querySelector('[aria-invalid="true"]'),
		).not.toBeInTheDocument();
	},
};

/* ─────────────────────────────────────────────────────────────────────────
 * Message placement — where a form's messages land, and moving them
 * ───────────────────────────────────────────────────────────────────────── */

const messageSchema = {
	type: "object" as const,
	required: ["short_description"],
	properties: {
		short_description: { type: "string" as const, title: "Short description" },
		email: { type: "string" as const, format: "email", title: "Email" },
	},
} satisfies JSONSchema7;

/**
 * The default: a save's outcome — including the mandatory-field rollup — lands
 * in the action bar, beside the button that produced it. Submit with the
 * description empty to see it.
 */
export const MessagesInActionBar: Story = {
	name: "Messages — action bar (default)",
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>({
			short_description: "",
			email: "not-an-email",
		});
		return (
			<NowForm
				schema={messageSchema}
				data={data}
				onChange={(next) => setData(next)}
				actions={{ submit: { onSubmit, label: "Save" } }}
			/>
		);
	},
};

/**
 * The same form with the `action` bucket floated instead. Nothing else changes
 * — placement is one option, and only a floating card gets a close button.
 */
export const MessagesAsToast: Story = {
	name: "Messages — toast",
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>({
			short_description: "",
			email: "not-an-email",
		});
		return (
			<NowForm
				schema={messageSchema}
				data={data}
				onChange={(next) => setData(next)}
				actions={{ submit: { onSubmit, label: "Save" } }}
				messageOptions={{ action: { display: "toast" } }}
			/>
		);
	},
};

/** `onMessage` vetoes the rollup; the per-field errors still stand on their own. */
export const MessagesSuppressed: Story = {
	name: "Messages — summary suppressed",
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>({
			short_description: "",
			email: "not-an-email",
		});
		return (
			<NowForm
				schema={messageSchema}
				data={data}
				onChange={(next) => setData(next)}
				actions={{ submit: { onSubmit, label: "Save" } }}
				messageOptions={{
					onMessage: (event) => {
						if (event.operation === "validate") event.preventDefault();
					},
				}}
			/>
		);
	},
};

export const MessagePlacementInteraction: Story = {
	name: "Message placement (interaction)",
	tags: ["!dev", "interaction"],
	render: MessagesAsToast.render,
	play: async ({ canvasElement }) => {
		const user = userEvent.setup();
		const canvas = within(canvasElement);
		await user.click(canvas.getByRole("button", { name: "Save" }));

		// Routed to the toast, so it is portaled out of the story root…
		const summary = await screen.findByText(
			/mandatory fields are not filled in/i,
		);
		await expect(
			within(canvasElement).queryByText(/mandatory fields are not filled in/i),
		).not.toBeInTheDocument();
		// …and a floating card is the only kind the user can close.
		const stack = summary.closest(".ds-notification-stack");
		await expect(stack).toHaveClass("ds-notification-stack--toast");
		await user.click(
			screen.getAllByRole("button", { name: "Dismiss message" })[0],
		);
		await expect(
			screen.queryByText(/mandatory fields are not filled in/i),
		).not.toBeInTheDocument();

		// The field error is not a form message, so it stays put in the canvas.
		await expect(
			canvasElement.querySelector('[data-field-error="short_description"]'),
		).toBeInTheDocument();
	},
};
