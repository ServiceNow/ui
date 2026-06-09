/**
 * Canned configurations the playground can load via the sidebar.
 *
 * Each preset captures every editable surface:
 *   - schema    JSON Schema (structural)
 *   - ui        UI Schema (per-field hints)
 *   - data      current values
 *   - jsx       the JSX markup that wraps schema + ui + data
 *
 * The JSX has these names in scope:
 *   React, NowSchemaForm, NowSchemaField, schema, ui, data, setData
 *   + every @radix-ui/themes export (Button, TextField, Checkbox, etc.)
 */

export type Preset = {
  label: string;
  /**
   * `'table'` — JSX uses `<NowSchemaForm table sysId>` (mocked: the
   * playground swaps in schema/ui/data from the editors at render time).
   * `'schema'` — JSX uses schema/ui/data props directly.
   */
  mode: "table" | "schema";
  schema: unknown;
  ui: unknown;
  data: unknown;
  jsx: string;
};

export type PresetGroup = {
  adapter: string;
  presets: Record<string, Preset>;
};

/**
 * sys_user schema derived from the real GraphQL formLayout response.
 * Types, choices, maxLengths and field hints match what the server returns.
 */
const sysUserSchema = {
  type: "object",
  properties: {
    user_name: {
      title: "User ID",
      type: "string",
      maxLength: 40,
    },
    first_name: {
      title: "First name",
      type: "string",
      maxLength: 50,
    },
    last_name: {
      title: "Last name",
      type: "string",
      maxLength: 50,
    },
    title: {
      title: "Title",
      type: "string",
      maxLength: 60,
    },
    department: {
      title: "Department",
      type: "string",
      "x-snc-reference": {
        table: "cmn_department",
        displayField: "name",
      },
    },
    user_password: {
      title: "Password",
      type: "string",
      maxLength: 100,
    },
    password_needs_reset: {
      title: "Password needs reset",
      description: "User will be prompted to change password at next login",
      type: "boolean",
    },
    locked_out: {
      title: "Locked out",
      description: "When checked, user cannot login",
      type: "boolean",
    },
    active: {
      title: "Active",
      description: "Inactive users do not show in user choice lists",
      type: "boolean",
    },
    identity_type: {
      title: "Identity type",
      type: "string",
      oneOf: [
        {
          const: "",
          title: "-- None --",
        },
        {
          const: "human",
          title: "Human",
        },
        {
          const: "machine",
          title: "Machine",
        },
        {
          const: "ai_agent",
          title: "AI",
        },
        {
          const: "unclassified",
          title: "-",
        },
      ],
    },
    web_service_access_only: {
      title: "Web service access only",
      description:
        "Prevent user from accessing UI, and require a SOAP role to make API protocol calls (such as SOAP and WSDL requests)",
      type: "boolean",
    },
    internal_integration_user: {
      title: "Internal Integration User",
      type: "boolean",
    },
    email: {
      title: "Email",
      type: "string",
      format: "email",
      maxLength: 100,
    },
    preferred_language: {
      title: "Language",
      type: "string",
      oneOf: [
        {
          const: "",
          title: "-- None --",
        },
        {
          const: "en",
          title: "English",
        },
      ],
    },
    notification: {
      title: "Notification",
      description:
        "Enable or disable notifications for this user ie. email, SMS etc",
      type: "string",
      oneOf: [
        {
          const: "1",
          title: "Disable",
        },
        {
          const: "2",
          title: "Enable",
        },
      ],
    },
    calendar_integration: {
      title: "Calendar integration",
      type: "string",
      oneOf: [
        {
          const: "",
          title: "-- None --",
        },
        {
          const: "1",
          title: "Outlook",
        },
      ],
    },
    time_zone: {
      title: "Time zone",
      type: "string",
      oneOf: [
        {
          const: "",
          title: "System (America/Los_Angeles)",
        },
        {
          const: "Canada/Atlantic",
          title: "Canada/Atlantic",
        },
        {
          const: "Canada/Central",
          title: "Canada/Central",
        },
        {
          const: "Canada/Eastern",
          title: "Canada/Eastern",
        },
        {
          const: "Canada/Mountain",
          title: "Canada/Mountain",
        },
        {
          const: "Canada/Pacific",
          title: "Canada/Pacific",
        },
        {
          const: "Europe/Amsterdam",
          title: "Europe/Amsterdam",
        },
        {
          const: "Europe/Berlin",
          title: "Europe/Berlin",
        },
        {
          const: "Europe/Brussels",
          title: "Europe/Brussels",
        },
        {
          const: "Europe/Copenhagen",
          title: "Europe/Copenhagen",
        },
        {
          const: "Europe/Dublin",
          title: "Europe/Dublin",
        },
        {
          const: "Europe/London",
          title: "Europe/London",
        },
        {
          const: "Europe/Madrid",
          title: "Europe/Madrid",
        },
        {
          const: "Europe/Paris",
          title: "Europe/Paris",
        },
        {
          const: "Europe/Rome",
          title: "Europe/Rome",
        },
        {
          const: "Europe/Stockholm",
          title: "Europe/Stockholm",
        },
        {
          const: "Europe/Zurich",
          title: "Europe/Zurich",
        },
        {
          const: "GMT",
          title: "GMT",
        },
        {
          const: "Hongkong",
          title: "Hongkong",
        },
        {
          const: "US/Arizona",
          title: "US/Arizona",
        },
        {
          const: "US/Central",
          title: "US/Central",
        },
        {
          const: "US/Eastern",
          title: "US/Eastern",
        },
        {
          const: "US/Hawaii",
          title: "US/Hawaii",
        },
        {
          const: "US/Mountain",
          title: "US/Mountain",
        },
        {
          const: "US/Pacific",
          title: "US/Pacific",
        },
      ],
    },
    date_format: {
      title: "Date format",
      description:
        "Display dates with this format (blank means system default)",
      type: "string",
      oneOf: [
        {
          const: "",
          title: "System (yyyy-MM-dd)",
        },
        {
          const: "MM/dd/yy",
          title: "MM/dd/yy",
        },
        {
          const: "dd/MM/yy",
          title: "dd/MM/yy",
        },
        {
          const: "MM-dd-yyyy",
          title: "MM-dd-yyyy",
        },
        {
          const: "MM/dd/yyyy",
          title: "MM/dd/yyyy",
        },
        {
          const: "dd-MM-yyyy",
          title: "dd-MM-yyyy",
        },
        {
          const: "dd/MM/yyyy",
          title: "dd/MM/yyyy",
        },
        {
          const: "dd.MM.yyyy",
          title: "dd.MM.yyyy",
        },
        {
          const: "yyyy/MM/dd",
          title: "yyyy/MM/dd",
        },
        {
          const: "yyyy.MM.dd",
          title: "yyyy.MM.dd",
        },
        {
          const: "yyyy-MM-dd",
          title: "yyyy-MM-dd",
        },
      ],
    },
    phone: {
      title: "Business phone",
      type: "string",
      maxLength: 40,
    },
    mobile_phone: {
      title: "Mobile phone",
      type: "string",
      maxLength: 40,
    },
    photo: {
      title: "Photo",
      type: "string",
      maxLength: 40,
    },
  },
};

const sysUserUi = {
  fields: {
    user_password: {
      "ui:widget": "password",
    },
  },
  layout: {
    sections: [
      {
        sysId: "5134502bc611227c019dbdc4d7e32319",
        caption: "",
        captionDisplay: "User",
        rows: [
          [
            {
              fields: [
                "user_name",
                "first_name",
                "last_name",
                "title",
                "department",
                "user_password",
                "password_needs_reset",
                "locked_out",
                "active",
                "identity_type",
                "web_service_access_only",
                "internal_integration_user",
              ],
            },
            {
              fields: [
                "email",
                "preferred_language",
                "notification",
                "calendar_integration",
                "time_zone",
                "date_format",
                "phone",
                "mobile_phone",
                "photo",
              ],
            },
          ],
        ],
      },
    ],
  },
};

/** Real record values from the sample response (booleans coerced from strings). */
const sysUserData = {
  calendar_integration: "1",
  user_name: "jackie.chan",
  locked_out: false,
  last_name: "Chan",
  active: true,
  web_service_access_only: false,
  notification: "2",
  internal_integration_user: false,
  department: "9a7ed3f03710200044e0bfc8bcbe5db7",
  first_name: "Jackie",
  email: "jackie.chan@example.com",
  password_needs_reset: false,
};

const defaultPreset: Preset = {
  label: "Default",
  mode: "table",
  schema: sysUserSchema,
  ui: sysUserUi,
  data: sysUserData,
  jsx: `<NowSchemaForm table="sys_user" sysId="62826bf03710200044e0bfc8bcbe5df1" />`,
};

const schemaFiltered: Preset = {
  label: "Schema filtered",
  mode: "table",
  schema: sysUserSchema,
  ui: sysUserUi,
  data: sysUserData,
  jsx: `<NowSchemaForm table="sys_user" sysId="62826bf03710200044e0bfc8bcbe5df1" selective>
    <NowSchemaField name="user_name" readOnly />
    <NowSchemaField name="first_name" />
    <NowSchemaField name="last_name" />
    <NowSchemaField name="email" />
    <NowSchemaField name="title" />
    <NowSchemaField name="department" />
</NowSchemaForm>`,
};

const uiOverrides: Preset = {
  label: "UI overrides",
  mode: "table",
  schema: sysUserSchema,
  ui: sysUserUi,
  data: sysUserData,
  jsx: `<NowSchemaForm table="sys_user" sysId="62826bf03710200044e0bfc8bcbe5df1">
    <NowSchemaField name="user_name" placeholder="e.g. jackie.chan" />
    <NowSchemaField name="email" description="Where notifications are sent" />
    <NowSchemaField name="notification" widget="radio" />
    <NowSchemaField name="active" />
</NowSchemaForm>`,
};

const interceptSubmit: Preset = {
  label: "Intercept submit",
  mode: "table",
  schema: sysUserSchema,
  ui: sysUserUi,
  data: sysUserData,
  jsx: `// onSubmit receives { data, preventDefault }.
//
//   1. Your handler runs first (awaited if async).
//   2. The default Glide save runs AFTER — UNLESS you call preventDefault().
//
// Three common patterns:
//   • validate-then-save → read data; return → default runs
//   • conditional save   → if (!ok) preventDefault()
//   • replace default    → preventDefault(); doYourOwnSave(data)
//
// Throwing from the handler also prevents the default; the error shows
// inline on the form. In schema mode (BYO) preventDefault is a no-op
// because there's no default save to stop.
//
// Below: validate-then-prevent. Try clearing user_name and saving to
// see preventDefault block the save. Uncomment the REPLACE PATH line
// to skip the default save unconditionally.

<NowSchemaForm
    table="sys_user"
    sysId="62826bf03710200044e0bfc8bcbe5df1"
    submitLabel="Save (intercepted)"
    onSubmit={async ({ data, preventDefault }) => {
        console.log('[playground] consumer intercepted submit:', data)

        // preventDefault()    // ← REPLACE PATH: skip the default Glide save

        // Validate / log / notify. By default the form proceeds to save
        // after this handler resolves.
        if (!data.user_name) {
            preventDefault()
            alert('user_name is required — cancelling save.')
            return
        }
    }}
/>`,
};

const customRender: Preset = {
  label: "Custom render",
  mode: "table",
  schema: sysUserSchema,
  ui: sysUserUi,
  data: sysUserData,
  jsx: `<NowSchemaForm table="sys_user" sysId="62826bf03710200044e0bfc8bcbe5df1">
    <NowSchemaField
        name="first_name"
        render={({ value, setValue }) => (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                    style={{
                        padding: '2px 8px',
                        borderRadius: 12,
                        background: '#dbeafe',
                        color: '#1e3a8a',
                        fontSize: 12,
                        fontWeight: 600,
                    }}
                >
                    First name
                </span>
                <input
                    type="text"
                    value={value ?? ''}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="edit title…"
                    style={{
                        flex: 1,
                        padding: '4px 8px',
                        border: '1px solid #c0c7d0',
                        borderRadius: 4,
                        font: 'inherit'
                    }}
                />
            </div>
        )}
    />
</NowSchemaForm>`,
};

const kitchenSink: Preset = {
  label: "Kitchen sink (all widgets)",
  mode: "schema",
  schema: {
    type: "object",
    properties: {
      short_description: {
        type: "string",
        title: "Short description",
        maxLength: 160,
      },
      description: {
        type: "string",
        title: "Description",
        description: "Rendered as textarea via UI Schema",
        maxLength: 4000,
      },
      active: { type: "boolean", title: "Active" },
      priority_count: {
        type: "integer",
        title: "Priority order",
        minimum: 0,
        maximum: 10,
      },
      risk_score: {
        type: "number",
        title: "Risk score",
        description: "Decimal allowed",
        minimum: 0,
        maximum: 100,
      },
      state: {
        type: "string",
        title: "State (select)",
        oneOf: [
          { const: "1", title: "New" },
          { const: "2", title: "In Progress" },
          { const: "6", title: "Resolved" },
          { const: "7", title: "Closed" },
        ],
      },
      priority: {
        type: "string",
        title: "Priority (radio)",
        oneOf: [
          { const: "1", title: "1 - Critical" },
          { const: "2", title: "2 - High" },
          { const: "3", title: "3 - Moderate" },
          { const: "4", title: "4 - Low" },
        ],
      },
      opened_at: { type: "string", format: "date-time", title: "Opened at" },
      due_date: { type: "string", format: "date", title: "Due date" },
      email: { type: "string", format: "email", title: "Contact email" },
      homepage: { type: "string", format: "uri", title: "Homepage" },
      api_token: { type: "string", title: "API token (password)" },
      assigned_to: {
        type: "string",
        title: "Assigned to (reference)",
        "x-snc-reference": { table: "sys_user", displayField: "name" },
      },
      unknown_type: {
        type: "string",
        format: "binary",
        title: "Unknown format (fallback)",
      },
    },
    required: ["short_description"],
  },
  ui: {
    fields: {
      description: {
        "ui:widget": "textarea",
        "ui:placeholder": "Type some details…",
        "ui:options": { rows: 5 },
      },
      priority: { "ui:widget": "radio" },
      api_token: { "ui:widget": "password" },
    },
    layout: {
      sections: [
        {
          sysId: "incident-overview",
          caption: "",
          captionDisplay: "Incident",
          rows: [
            [{ fields: ["short_description"] }, { fields: ["state"] }],
            [{ fields: ["description"] }],
            [
              { fields: ["priority"] },
              { fields: ["priority_count", "risk_score"] },
            ],
          ],
        },
        {
          sysId: "incident-people",
          caption: "",
          captionDisplay: "People & timing",
          rows: [
            [{ fields: ["email"] }, { fields: ["assigned_to"] }],
            [{ fields: ["opened_at"] }, { fields: ["due_date"] }],
          ],
        },
        {
          sysId: "incident-misc",
          caption: "",
          captionDisplay: "Misc",
          rows: [
            [
              { fields: ["homepage", "api_token"] },
              { fields: ["active", "unknown_type"] },
            ],
          ],
        },
      ],
    },
  },
  data: {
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
  },
  jsx: `<NowSchemaForm
    schema={schema}
    ui={ui}
    data={data}
    onChange={setData}
/>`,
};

const empty: Preset = {
  label: "Empty (start from scratch)",
  mode: "schema",
  schema: { type: "object", properties: {} },
  ui: { fields: {} },
  data: {},
  jsx: `<NowSchemaForm
    schema={schema}
    ui={ui}
    data={data}
    onChange={setData}
/>`,
};

const byoSchema: Preset = {
  label: "BYO schema",
  mode: "schema",
  schema: {
    type: "object",
    properties: {
      title: { type: "string", title: "Title", maxLength: 80 },
      body: { type: "string", title: "Body" },
      priority: {
        type: "string",
        title: "Priority",
        oneOf: [
          { const: "low", title: "Low" },
          { const: "med", title: "Medium" },
          { const: "high", title: "High" },
        ],
      },
      published: { type: "boolean", title: "Published" },
      due_date: { type: "string", format: "date", title: "Due date" },
    },
    required: ["title"],
  },
  ui: {
    fields: {
      body: { "ui:widget": "textarea", "ui:options": { rows: 4 } },
      priority: { "ui:widget": "radio" },
    },
  },
  data: { title: "Hello, world", priority: "med", published: true },
  jsx: `<NowSchemaForm
    schema={schema}
    ui={ui}
    data={data}
    onChange={setData}
/>`,
};

export const PRESET_GROUPS: PresetGroup[] = [
  {
    adapter: "React",
    presets: {
      default: defaultPreset,
      "schema-filtered": schemaFiltered,
      "ui-overrides": uiOverrides,
      "custom-render": customRender,
      "intercept-submit": interceptSubmit,
      "byo-schema": byoSchema,
      "kitchen-sink": kitchenSink,
      empty,
    },
  },
  // Future: { adapter: 'Vue', presets: { ... } }, { adapter: 'Angular', ... }
];

/** Flat lookup for switching presets by id. */
export const PRESETS: Record<string, Preset> = Object.fromEntries(
  PRESET_GROUPS.flatMap((g) => Object.entries(g.presets)),
);
