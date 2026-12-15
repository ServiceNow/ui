import type { Meta, StoryObj } from "@storybook/react";
import type { JSONSchema7 } from "json-schema";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { hasStoredConnection } from "../stories/connect";
import { formFixtures, sysUserFixture } from "../stories/fixtures";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Input, Switch } from "../unstyled";
import { Button } from "./Button";
import { Card, CardBody, CardFooter, CardHeader, CardTitle } from "./Card";
import { NowField } from "./NowField";
import type { NowFormProps, NowFormSubmitEvent } from "./NowForm";
import { NowForm, NowFormActions, NowFormProvider } from "./NowForm";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogTitle,
	DialogTrigger,
} from "./unstyled/Dialog";

// `onSubmit` here is a Storybook arg, not a real `NowForm` prop (that's
// `actions.submit.onSubmit` now) — kept as its own synthetic arg so every
// story's `fn()` spy plumbing stays untouched; each `render` wires it through
// via `actions={{ submit: { onSubmit } }}`.
type SchemaFormArgs = Extract<NowFormProps, { schema: JSONSchema7 }> & {
	onSubmit?: (event: NowFormSubmitEvent) => void | Promise<void>;
};

const meta = {
	title: "Components/Platform/NowForm",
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

// Table mode fetches a live schema + record either through the Storybook
// dev-server proxy (see .storybook/instance-proxy.ts, `storybook dev` only)
// or, once someone connected via the "Connect to a live instance" banner
// (src/stories/connect.tsx) *before this module last loaded* — works even in
// the deployed static build. Falls back to the schema-mode fixture below
// when neither is true.
//
// Checked once, at module-eval time, not with a hook: `makeLiveEditStory`
// below replaces each story's `render` outright (its `LivePreview` evaluates
// the active code sample instead), so `render` never runs and can't react to
// a connection made after this point anyway — this only decides which code
// sample the editor opens on, which is what's actually rendered. Connecting
// or disconnecting reloads the page (see connect.tsx) specifically so this
// check re-runs with the right answer.
declare const __INSTANCE_AVAILABLE__: boolean;

const useLiveProxy = __INSTANCE_AVAILABLE__ || hasStoredConnection();

/* ─────────────────────────────────────────────────────────────────────────
 * 1. Default — sys_user full form
 * ───────────────────────────────────────────────────────────────────────── */

export const Default: Story = {
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>(
			sysUserFixture.data,
		);
		return useLiveProxy ? (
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
// Table mode — fetches live schema + record via \`storybook dev\`'s /api proxy,
// or once you connect via the "Connect to a live instance" banner above.

import React from "react";
import { NowForm } from "@servicenow/ui-react";

export default function Story() {
  return (
    <NowForm table="sys_user" sysId="62826bf03710200044e0bfc8bcbe5df1" />
  );
}
`.trim();

const schemaSnippet = `
// Schema mode (BYO) — supply schema + data directly, no live instance required.

import React, { useState } from "react";
import { NowForm } from "@servicenow/ui-react";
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
${useLiveProxy ? liveSnippet : schemaSnippet}


/**
${useLiveProxy ? schemaSnippet : liveSnippet}
*/
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * 2. Selective — `selective` + explicit NowField children render only a
 * subset of the schema's fields. Adding a live version is nothing but
 * swapping schema/ui/data/onChange for table/sysId — `selective` and the
 * NowField overrides apply to whatever schema is present either way.
 * ───────────────────────────────────────────────────────────────────────── */

// A function, not a shared JSX element — each render site gets its own
// fresh element tree rather than reusing one React element object across
// independent mounts (Selective's own two branches, and SelectiveInteraction
// below). Returns a plain array, not a Fragment: NowForm's selective-mode
// logic walks `children` with `Children.forEach`, which flattens arrays but
// treats a Fragment as one opaque child — wrapping these in `<>...</>` would
// make every field invisible to it.
function selectiveChildren() {
	return [
		<NowField key="user_name" name="user_name" readOnly />,
		<NowField key="first_name" name="first_name" />,
		<NowField key="last_name" name="last_name" />,
		<NowField key="email" name="email" />,
		<NowField key="title" name="title" />,
		<NowField key="department" name="department" />,
	];
}

export const Selective: Story = {
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>(
			sysUserFixture.data,
		);
		return useLiveProxy ? (
			<NowForm
				table="sys_user"
				sysId="62826bf03710200044e0bfc8bcbe5df1"
				selective
			>
				{selectiveChildren()}
			</NowForm>
		) : (
			<NowForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={(next) => setData(next)}
				actions={{ submit: { onSubmit, label: "Save" } }}
				selective
			>
				{selectiveChildren()}
			</NowForm>
		);
	},
};

const selectiveLiveSnippet = `
// Table mode — fetches live schema + record via \`storybook dev\`'s /api proxy,
// or once you connect via the "Connect to a live instance" banner above.

import React from "react";
import { NowForm, NowField } from "@servicenow/ui-react";

export default function Story() {
  return (
    <NowForm table="sys_user" sysId="62826bf03710200044e0bfc8bcbe5df1" selective>
      <NowField name="user_name" readOnly />
      <NowField name="first_name" />
      <NowField name="last_name" />
      <NowField name="email" />
      <NowField name="title" />
      <NowField name="department" />
    </NowForm>
  );
}
`.trim();

const selectiveSchemaSnippet = `
// Schema mode (BYO) — supply schema + data directly, no live instance required.

import React, { useState } from "react";
import { NowForm, NowField } from "@servicenow/ui-react";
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
`.trim();

makeLiveEditStory(Selective, {
	availableImports: sysUserImports,
	code: `
${useLiveProxy ? selectiveLiveSnippet : selectiveSchemaSnippet}


/**
${useLiveProxy ? selectiveSchemaSnippet : selectiveLiveSnippet}
*/
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * 3. Advanced — one form combining several features, each field carrying
 * one or more of them: a custom render escape hatch, per-field
 * placeholder/description/widget overrides, a field-level `validate`
 * function, an intercepted submit that reuses the validation engine for
 * checks the schema can't express, and messages routed to a toast instead of
 * the action bar. `selective` trims sys_user's ~20 fields down to just the
 * ones carrying a feature (plus the two the intercept's cross-field check
 * needs). Same "swap schema/ui/data/onChange for table/sysId" rule applies
 * for the live version — none of the above are schema-source-specific.
 * ───────────────────────────────────────────────────────────────────────── */

// A field-level validator, shaped to be usable both as a NowField `validate`
// prop (AdvancedInteraction below still uses it that way) and called
// directly (Advanced's own handleSubmit does — see there for why). Either
// way, preventDefault() makes its return value authoritative for the field,
// discarding whatever the built-in JSON-Schema check found.
const emailValidate = ({
	value,
	preventDefault,
}: {
	value: unknown;
	preventDefault: () => void;
}) => {
	preventDefault();
	if (!value) return null;
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))
		? null
		: "Enter a valid email address";
};

export const Advanced: Story = {
	render: () => {
		const [data, setData] = useState<Record<string, unknown>>(
			sysUserFixture.data,
		);

		const handleSubmit = async ({
			data: d,
			preventDefault,
			validateField,
			validateForm,
			setFieldErrors,
			setFormMessages,
		}: NowFormSubmitEvent) => {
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

			// 2. Email uses the custom renderer below too, which — like any
			//    NowField `render` — ignores `validate`. Call the same
			//    validator directly instead and report it through
			//    setFieldErrors; FieldRenderer shows a field's errors
			//    alongside its content regardless of how they got set, so
			//    this displays identically to a `validate`-prop error.
			const emailError = emailValidate({
				value: d.email,
				preventDefault: () => {},
			});
			if (emailError) {
				setFieldErrors({ email: [emailError] });
				preventDefault();
				return;
			}

			// 3. Or run the whole form through the engine and layer a
			//    cross-field business rule the schema can't express on top of
			//    its rollup.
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

			// Both checks passed. Schema mode has no default save, so show
			// something to prove the submit actually went through; table mode
			// already has a real save to fall through to.
			if (!useLiveProxy) {
				alert(`Saved — submitted:\n${JSON.stringify(d, null, 2)}`);
			}
		};

		// A plain callback, shared between the live and schema <NowForm> below, and
		// across all three text fields — sharing a prop *value* like this has none
		// of the Fragment/array caveats that sharing *children* would (see the
		// comment near the bottom). It derives its own label/id from
		// name/schema.title, so the same function works for any text field.
		// Renders into the same ds-form__field/ds-form__label/ds-form__input classes
		// the built-in widgets use, so it blends in with Locked out/Active instead of
		// inventing its own look.
		const renderField = ({
			name,
			schema,
			value,
			setValue,
		}: {
			name: string;
			schema: JSONSchema7 & { title?: string; type?: string };
			value: unknown;
			setValue: (value: unknown) => void;
		}) => (
			<div className="ds-form__field">
				<label htmlFor={`custom-${name}`} className="ds-form__label">
					{schema.title ?? name}
				</label>
				{schema.type === "boolean" ? (
					<Switch
						id={`custom-${name}`}
						checked={value as boolean}
						onCheckedChange={(checked) => setValue(checked)}
					/>
				) : (
					<Input
						id={`custom-${name}`}
						type="text"
						className="ds-form__input"
						value={(value as string) ?? ""}
						onChange={(e) => setValue(e.target.value)}
					/>
				)}
			</div>
		);

		// NowFormProps is a discriminated union (table+sysId XOR
		// schema+ui+data+onChange, each side typing the other as `never`), so
		// this can't be a single spread-props <NowForm> — it has to be two
		// literal calls. Their children (identical in both) are direct JSX
		// siblings, not an array: extractOverrides walks `children` with
		// `Children.forEach` checking each child is a NowField; a
		// `<>...</>` Fragment would be one opaque child of the wrong type and
		// every override would be silently ignored. Written as siblings like
		// this, they don't need `key`s either — that's only for children
		// built from a `[...]` array (or `.map()`). With `selective`, only
		// these fields render at all — each carries at least one feature;
		// locked_out/active carry none of their own but are the pair the
		// intercepted submit's cross-field check above needs visible to
		// demonstrate.
		//
		// NowFormProvider + NowFormActions: the header's "Publish" button is
		// the SAME submit action as the footer's "Save (intercepted)", just
		// relabeled at this render site via actionOverrides — both share one
		// run state, so clicking either disables both and shows the same
		// result.
		//
		// The <style> below is scoped to this one story via the
		// advanced-story class — it never leaks to any other story's own
		// .ds-form. It restyles the one thing that's otherwise fixed by
		// NowForm's own CSS: laying fields out in a 3-column grid, which
		// `selective` mode has no layout prop for at all (the row/cell grid
		// NowForm can build from `ui.layout` only applies outside selective
		// mode) — and removes the action bar's border-top where it's
		// rendered a second time in the card header (that border exists to
		// separate a footer bar from the fields above it — not needed here).
		// The custom-rendered fields need no styling of their own: they
		// render into the library's own `ds-form__field`/`ds-form__label`/
		// `ds-form__input` classes (see renderField above), which
		// Form.css already themes off the same tokens as every other field.
		return (
			<NowFormProvider>
				<style>{`
					/* Grid layout */
  					.advanced-story .ds-form {
  					  display: grid;
  					  grid-template-columns: 1fr 1fr 1fr;
  					  gap: 24px;
  					  align-items: stretch;
  					}

					.advanced-story .ds-card__footer {
					  justify-content: center;
					}
  					.advanced-story .ds-form__messages,
  					.advanced-story .ds-form__actions {
  					  grid-column: 1 / -1;
  					  border-top: none;
  					  padding-top: 0;
  					  margin-top: 0;
  					}

  					/* Field container */
  					.advanced-story .ds-form__field {
  					  position: relative;
  					  display: flex;
  					  flex-direction: column;
  					  overflow: visible;
  					  padding-top: 10px;
  					}

  					/* Label */
  					.advanced-story .ds-form__label {
  					  display: inline-block;
  					  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), color 0.3s ease;
  					  transform-origin: left center;
  					  margin-bottom: 4px;
  					  cursor: default;
  					}

  					.advanced-story .ds-form__field:hover .ds-form__label,
  					.advanced-story .ds-form__field:focus-within .ds-form__label {
  					  transform: scale(1.15) translateX(2px);
  					  color: #3b82f6;
  					  font-weight: bold;
  					}

  					/* Input */
  					.advanced-story .ds-form__field input {
  					  transition: border-color 0.3s ease, box-shadow 0.3s ease;
  					  border: 1px solid #ddd;
  					  padding: 8px;
  					  border-radius: 4px;
  					}

  					.advanced-story .ds-form__field:focus-within input {
  					  border-color: #3b82f6;
  					  box-shadow: 0 2px 0 -1px #3b82f6;
  					  outline: none;
  					}
				`}</style>
				<Card
					className="advanced-story"
					raised
					style={{ justifySelf: "center" }}
				>
					<CardHeader className="advanced-story__header">
						<CardTitle>Advanced</CardTitle>
					</CardHeader>
					<CardBody>
						{useLiveProxy ? (
							<NowForm
								table="sys_user"
								sysId="62826bf03710200044e0bfc8bcbe5df1"
								selective
								actions={{
									submit: {
										label: "Save (intercepted)",
										onSubmit: handleSubmit,
									},
									hideActions: true,
								}}
								messageOptions={{ action: { display: "toast" } }}
							>
								<NowField name="user_name" render={renderField} />
								<NowField name="first_name" render={renderField} />
								<NowField name="email" render={renderField} />
								<NowField
									name="locked_out"
									description="Prevents sign-in until cleared"
									render={renderField}
								/>
								<NowField name="active" render={renderField} />
							</NowForm>
						) : (
							<NowForm
								schema={sysUserFixture.schema}
								ui={sysUserFixture.ui}
								data={data}
								onChange={(next) => setData(next)}
								selective
								actions={{
									submit: {
										label: "Save (intercepted)",
										onSubmit: handleSubmit,
									},
									hideActions: true,
								}}
								messageOptions={{ action: { display: "toast" } }}
							>
								<NowField name="user_name" render={renderField} />
								<NowField name="first_name" render={renderField} />
								<NowField name="email" render={renderField} />
								<NowField
									name="locked_out"
									description="Prevents sign-in until cleared"
									render={renderField}
								/>
								<NowField name="active" render={renderField} />
							</NowForm>
						)}
					</CardBody>
					<CardFooter>
						<NowFormActions actionOverrides={{ save: { label: "Publish" } }} />
					</CardFooter>
				</Card>
			</NowFormProvider>
		);
	},
};

// One clean example, not "live + a commented-out schema copy" — Advanced's
// shared logic (below) is big enough that duplicating it, even inside a
// comment, would make this the least copy-pasteable story in the file.
// `useLiveProxy` still picks which data source it targets; only that one
// line's worth of props actually differs between the two.
makeLiveEditStory(Advanced, {
	availableImports: sysUserImports,
	code: `
${
	useLiveProxy
		? `import React from "react";
import { Card, CardBody, CardHeader, CardFooter, CardTitle, NowForm, NowField, NowFormActions, NowFormProvider, Switch, Input } from "@servicenow/ui-react";
import type { NowFormSubmitEvent } from "@servicenow/ui-react";`
		: `import React, { useState } from "react";
import { Card, CardBody, CardHeader, CardFooter,CardTitle, NowForm, NowField, NowFormActions, NowFormProvider, Switch, Input } from "@servicenow/ui-react";
import type { NowFormSubmitEvent } from "@servicenow/ui-react";
import { schema, ui, initialData } from "story:preset";`
}

// Shaped to be usable both as a NowField \`validate\` prop and called
// directly — handleSubmit below calls it directly for Email, since Email
// uses a custom \`render\` too (see renderField's comment).
const emailValidate = ({ value, preventDefault }: { value: unknown; preventDefault: () => void }) => {
  preventDefault();
  if (!value) return null;
  return /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(String(value))
    ? null
    : 'Enter a valid email address';
};

const handleSubmit = async ({
  data,
  preventDefault,
  validateField,
  validateForm,
  setFieldErrors,
  setFormMessages,
}: NowFormSubmitEvent) => {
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

  // Email's own render (below) means NowField's \`validate\` prop would be
  // ignored — call the same validator directly and report it through
  // setFieldErrors instead; a field's errors show next to its content
  // either way, regardless of how they were set.
  const emailError = emailValidate({ value: data.email, preventDefault: () => {} });
  if (emailError) {
    setFieldErrors({ email: [emailError] });
    preventDefault();
    return;
  }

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
  }
};

// A plain callback, shared between the live and schema <NowForm> below, and
// across all three text fields — sharing a prop *value* like this has none
// of the Fragment/array caveats that sharing *children* would (see the
// comment near the bottom). It derives its own label/id from
// name/schema.title, so the same function works for any text field.
// Renders into the same ds-form__field/ds-form__label/ds-form__input classes
// the built-in widgets use, so it blends in with Locked out/Active instead of
// inventing its own look.
const renderField = ({
	name,
	schema,
	value,
	setValue,
}: {
	name: string;
	schema: JSONSchema7 & { title?: string; type?: string };
	value: unknown;
	setValue: (value: unknown) => void;
}) => (
	  <div className="ds-form__field">
	  <label htmlFor={\`custom-\${name}\`} className="ds-form__label">
		{schema.title ?? name}
	  </label>
	  {schema.type === "boolean" ? (
		<Switch
		  id={\`custom-\${name}\`}
		  checked={value as boolean}
		  onCheckedChange={(checked) => setValue(checked)}
		/>
	  ) : (
		<Input
		  id={\`custom-\${name}\`}
		  type="text"
		  className="ds-form__input"
		  value={(value as string) ?? ""}
		  onChange={(e) => setValue(e.target.value)}
		/>
	  )}
	  </div>
);

export default function Story() {
  ${useLiveProxy ? "" : "const [data, setData] = useState(initialData);\n  "}return (
    <NowFormProvider>
      <style>{\`
        /* Grid layout */
  		.advanced-story .ds-form {
  		  display: grid;
  		  grid-template-columns: 1fr 1fr 1fr;
  		  gap: 24px;
  		  align-items: stretch;
  		}
		.advanced-story .ds-card__footer {
			justify-content: center;
		}
  		.advanced-story .ds-form__messages,
  		.advanced-story .ds-form__actions {
  		  grid-column: 1 / -1;
  		  border-top: none;
  		  padding-top: 0;
  		  margin-top: 0;
  		}

  		/* Field container */
  		.advanced-story .ds-form__field {
  		  position: relative;
  		  display: flex;
  		  flex-direction: column;
  		  overflow: visible;
  		  padding-top: 10px;
  		}

  		/* Label */
  		.advanced-story .ds-form__label {
  		  display: inline-block;
  		  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), color 0.3s ease;
  		  transform-origin: left center;
  		  margin-bottom: 4px;
  		  cursor: default;
  		}

  		.advanced-story .ds-form__field:hover .ds-form__label,
  		.advanced-story .ds-form__field:focus-within .ds-form__label {
  		  transform: scale(1.15) translateX(2px);
  		  color: #3b82f6;
  		  font-weight: bold;
  		}

  		/* Input */
  		.advanced-story .ds-form__field input {
  		  transition: border-color 0.3s ease, box-shadow 0.3s ease;
  		  border: 1px solid #ddd;
  		  padding: 8px;
  		  border-radius: 4px;
  		}

  		.advanced-story .ds-form__field:focus-within input {
  		  border-color: #3b82f6;
  		  box-shadow: 0 2px 0 -1px #3b82f6;
  		  outline: none;
  		}
      \`}</style>
      <Card className="advanced-story" raised style={{ justifySelf: "center" }}>
        <CardHeader className="advanced-story__header">
          <CardTitle>Advanced</CardTitle>
        </CardHeader>
        <CardBody>
          <NowForm
            ${
							useLiveProxy
								? `table="sys_user"
            sysId="62826bf03710200044e0bfc8bcbe5df1"`
								: `schema={schema}
            ui={ui}
            data={data}
            onChange={setData}`
						}
            selective
            actions={{
              submit: { label: 'Save (intercepted)', onSubmit: handleSubmit },
              hideActions: true,
            }}
            messageOptions={{ action: { display: 'toast' } }}
          >
            <NowField name="user_name" render={renderField} />
			<NowField name="first_name" render={renderField} />
			<NowField name="email" render={renderField} />
			<NowField
				name="locked_out"
				description="Prevents sign-in until cleared"
				render={renderField}
			/>
			<NowField name="active" render={renderField} />
          </NowForm>
        </CardBody>
        <CardFooter>
		<NowFormActions actionOverrides={{ save: { label: 'Publish' } }} />
        </CardFooter>
      </Card>
    </NowFormProvider>
  );
}

/**
 * Features shown above, and how to try each one:
 *
 * - Data source (the NowForm props above): table + sysId for live data, or schema + ui + data + onChange for BYO — swap one for the other and nothing else here needs to change.
 * - NowFormActions + NowFormProvider + hideActions: the header's "Publish" button is the form's real submit action, just relabeled at this render site via actionOverrides — the form's own footer is hidden (hideActions) since this is the only action bar now. Click Publish or Delete to see the result.
 * - Card: just a visual container — its own header row holds the title and the NowFormActions button side by side for free.
 * - The <style> above: NowForm has no layout prop for a multi-column grid in selective mode, so this targets its own .ds-form class names directly, scoped to this one story via the advanced-story class so it never leaks elsewhere.
 * - Custom render (renderField, shared across User ID, First name, and Email, and across both branches above): derives its label/id from the field itself, so one function works for any text field — and renders into the library's own ds-form__field/ds-form__label/ds-form__input classes instead of inventing its own look, so it blends in with Locked out/Active.
 * - UI override: a description on Locked out (renders as a tooltip).
 * - Field-level validate on Email: NowField's render, once set, ignores everything else except name (including validate), so this calls emailValidate directly from handleSubmit instead of passing it as Email's validate prop — the error still shows next to the field the same way either way. Type something invalid into Email to see it.
 * - Intercepted submit (actions.submit.onSubmit): reuses the validation engine for checks the schema can't express. Set User ID to "admin" to see it rejected as reserved; check both Locked out and Active to see the cross-field rule fire.
 * - Messages routed to a toast (messageOptions) instead of the action bar — trigger either check above to see where it lands.
 * - selective: only these 5 of sys_user's ~20 fields render, in this order — not the schema's own field order. Keep the NowFields listed directly like this, not wrapped in a <>...</> fragment — NowForm looks for NowField elements directly among children, and a fragment wrapping them would be invisible to it.
 */
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * 4. BYO schema — hand-authored schema unrelated to any real table, so
 * there's no live version of this one: full schema shown in editor.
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
import { NowForm } from "@servicenow/ui-react";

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
 * 5. All field types — one field per built-in widget, except reference.
 * ───────────────────────────────────────────────────────────────────────── */

const allFieldTypesSchema: JSONSchema7 = {
	type: "object",
	properties: {
		name: { type: "string", title: "Text" },
		notes: { type: "string", title: "Text area" },
		secret: { type: "string", title: "Password" },
		email: { type: "string", format: "email", title: "Email" },
		website: { type: "string", format: "uri", title: "URL" },
		start_date: { type: "string", format: "date", title: "Date" },
		opened_at: { type: "string", format: "date-time", title: "Date and time" },
		start_time: { type: "string", format: "time", title: "Time" },
		price: { type: "number", title: "Number (min -100)", minimum: -100 },
		quantity: { type: "integer", title: "Integer (min -100)", minimum: -100 },
		active: { type: "boolean", title: "Boolean" },
		state: {
			type: "string",
			title: "Select",
			oneOf: [
				{ const: "new", title: "New" },
				{ const: "in_progress", title: "In progress" },
				{ const: "closed", title: "Closed" },
			],
		},
		impact: {
			type: "string",
			title: "Radio",
			oneOf: [
				{ const: "1", title: "High" },
				{ const: "2", title: "Medium" },
				{ const: "3", title: "Low" },
			],
		},
	},
	required: ["name"],
};

const allFieldTypesUi = {
	fields: {
		notes: { "ui:widget": "textarea", "ui:options": { rows: 3 } },
		secret: { "ui:widget": "password" },
		impact: { "ui:widget": "radio" },
	},
};

export const AllFieldTypes: Story = {
	name: "All field types",
	parameters: {
		connect: false,
		docs: {
			description: {
				story:
					"One field for each built-in widget: text, text area, password, email, URL, date, date and time, time, number, integer, boolean, select and radio. The reference widget isn't shown, because it looks records up on an instance.",
			},
		},
	},
	render: ({ onSubmit }) => {
		const [data, setData] = useState<Record<string, unknown>>({
			name: "Ada Lovelace",
			email: "ada@example.com",
			website: "https://example.com",
			start_date: "2026-12-14",
			opened_at: "2026-12-14T09:30:00",
			start_time: "01:30:00",
			price: 1.05,
			quantity: 2,
			active: true,
			state: "in_progress",
			impact: "2",
		});
		return (
			<NowForm
				schema={allFieldTypesSchema}
				ui={allFieldTypesUi}
				data={data}
				onChange={(next) => setData(next)}
				actions={{ submit: { onSubmit, label: "Save" } }}
			/>
		);
	},
};

/* ─────────────────────────────────────────────────────────────────────────
 * 6. In a Dialog
 * ───────────────────────────────────────────────────────────────────────── */

export const InDialog: Story = {
	name: "In a dialog",
	parameters: {
		connect: false,
		docs: {
			description: {
				story:
					"A `NowForm` as the body of a modal `Dialog`. The form's own Save closes the dialog. It starts open.",
			},
		},
	},
	render: ({ onSubmit }) => {
		const [open, setOpen] = useState(true);
		const [data, setData] = useState<Record<string, unknown>>(
			formFixtures.byoSchema.data,
		);
		return (
			<Dialog open={open} onOpenChange={setOpen}>
				<DialogTrigger asChild>
					<Button>Edit post</Button>
				</DialogTrigger>
				<DialogContent>
					<DialogTitle>Edit post</DialogTitle>
					<DialogDescription>
						Changes are saved when you press Save.
					</DialogDescription>
					<NowForm
						schema={formFixtures.byoSchema.schema}
						ui={formFixtures.byoSchema.ui}
						data={data}
						onChange={(next) => setData(next)}
						actions={{
							submit: {
								label: "Save",
								onSubmit: async (event) => {
									await onSubmit?.(event);
									setOpen(false);
								},
							},
						}}
					/>
				</DialogContent>
			</Dialog>
		);
	},
};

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

/* ── Selective — interaction test ──────────────────────────────────────────
 * Mirrors Selective: selective mode renders only the 6 listed fields.
 * Asserts user_name is read-only and that unlisted fields are absent.
 * ───────────────────────────────────────────────────────────────────────── */

export const SelectiveInteraction: Story = {
	name: "Selective (interaction)",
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
				{selectiveChildren()}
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

/* ── Advanced — interaction test ────────────────────────────────────────────
 * Mirrors Advanced's own onSubmit handler (not just the args spy), combined
 * with the custom render field:
 *   - The NowField render escape hatch on first_name (typing flows through
 *     setValue).
 *   - validateField + setFieldErrors, layering a custom "reserved" check on
 *     top of the engine's per-field result.
 *   - validateForm + setFormMessages, layering a cross-field business rule
 *     on top of the engine's aggregate rollup.
 * onSubmit still comes from args (called first) so the play function can
 * also assert on the plain call-count/shape contract. Uses the default
 * action-bar message placement (not Advanced's toast) so assertions can
 * query the canvas directly — the toast placement itself has no dedicated
 * interaction coverage after this pass; NowFormActions.md covers the
 * mechanism.
 * ───────────────────────────────────────────────────────────────────────── */

export const AdvancedInteraction: Story = {
	name: "Advanced (interaction)",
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
				selective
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
			>
				<NowField name="user_name" placeholder="e.g. john.doe" />
				<NowField name="locked_out" />
				<NowField
					name="first_name"
					render={({ value, setValue }) => (
						<input
							type="text"
							aria-label="First name"
							value={(value as string) ?? ""}
							onChange={(e) => setValue(e.target.value)}
							placeholder="edit first name…"
						/>
					)}
				/>
				<NowField name="active" />
				<NowField
					name="email"
					description="Where notifications are sent"
					validate={emailValidate}
				/>
			</NowForm>
		);
	},
	play: async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const user = userEvent.setup();

		// ── 1. Custom render — typing updates the value through setValue. ─────
		const customInput = canvas.getByPlaceholderText(
			"edit first name…",
		) as HTMLInputElement;
		await expect(customInput).toHaveValue("John");
		await user.clear(customInput);
		await user.type(customInput, "Jane");
		await expect(customInput).toHaveValue("Jane");

		const saveButton = () =>
			canvas.getByRole("button", { name: /Save \(intercepted\)/i });

		// ── 2. A reserved user_name is rejected via validateField + setFieldErrors. ──
		const userName = canvasElement.querySelector(
			"[data-field='user_name'] input",
		) as HTMLInputElement;
		await user.clear(userName);
		await user.type(userName, "admin");
		await user.click(saveButton());
		await expect(
			canvas.getByText("That user ID is reserved"),
		).toBeInTheDocument();

		// ── 3. Locked out + Active together fail the custom validateForm check. ──
		await user.clear(userName);
		await user.type(userName, "jane.doe");
		await user.click(canvas.getByRole("checkbox", { name: /Locked out/i }));
		await user.click(saveButton());
		await expect(
			canvas.getByText("A locked-out user cannot also be marked Active"),
		).toBeInTheDocument();

		// ── 4. Fix both checks → the consumer's onSubmit runs clean. ─────────────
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
