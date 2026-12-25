# Getting started (/ui/pr-preview/pr-328/docs/react/getting-started)

<Callout type="info" title="Set this up with an AI assistant">
A coding agent can do steps 2 and 3 for you. Give it the prompts below, and
see [Build with AI](/ui/pr-preview/pr-328/docs/react/ai-development) for how to point it at these
docs and keep it on track.
</Callout>

## Prerequisites [#prerequisites]

- Node.js 22.22 or later.
- A ServiceNow instance to deploy to. A personal developer instance works.
- The ServiceNow SDK, `@servicenow/sdk`.

## 1. Create a now-sdk app [#1-create-a-now-sdk-app]

Follow the SDK's
[getting started guide](https://servicenow.github.io/sdk/getting-started) to
install the SDK and create an app. The components run in the app's client
code, the part that renders in the browser.

## 2. Install the package [#2-install-the-package]

<Tabs items={["npm","pnpm","yarn","bun"]}>
<Tab value="npm">
```bash
npm install @servicenow/ui-react
```
</Tab>

<Tab value="pnpm">
```bash
pnpm add @servicenow/ui-react
```
</Tab>

<Tab value="yarn">
```bash
yarn add @servicenow/ui-react
```
</Tab>

<Tab value="bun">
```bash
bun add @servicenow/ui-react
```
</Tab>
</Tabs>

React 19.2 or later (`react` and `react-dom`) is a peer dependency. Install it
too if your app doesn't have it yet.

Or ask your AI assistant to do it:

```text
Install @servicenow/ui-react in this now-sdk app with the package manager the
project already uses. React 19.2 or later (react and react-dom) is a peer
dependency, so add it if the app doesn't have it. Then read https://servicenow.github.io/ui/pr-preview/pr-328/llms.txt so
you know how to use the components.
```

For the instructions to keep in your project's `AGENTS.md`, see
[Add the rules to your project](/ui/pr-preview/pr-328/docs/react/ai-development#add-the-rules-to-your-project).

## 3. Build a small screen [#3-build-a-small-screen]

Import each component from its own entry. Styles load with the import, so
there is no stylesheet to add.

<ComponentPreview playground="GettingStarted" defaultTab="Code">
```tsx
import { Button } from "@servicenow/ui-react/Button";
import {
	Card,
	CardBody,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@servicenow/ui-react/Card";
import { Field } from "@servicenow/ui-react/Input";
import { NotificationMessage } from "@servicenow/ui-react/NotificationMessage";
import { Textarea } from "@servicenow/ui-react/Textarea";
import { useState } from "react";

type Note = { id: number; text: string; time: string };

export default function App() {
	const [draft, setDraft] = useState("");
	const [notes, setNotes] = useState<Note[]>([]);
	const [savedId, setSavedId] = useState<number | null>(null);

	function addNote() {
		const time = new Date().toLocaleTimeString([], { timeStyle: "short" });
		const id = Date.now();
		setNotes([{ id, text: draft.trim(), time }, ...notes]);
		setDraft("");
		setSavedId(id);
	}

	return (
		<Card style={{ width: "100%", maxWidth: 480 }}>
			<CardHeader>
				<CardTitle>INC0010023</CardTitle>
			</CardHeader>
			<CardBody style={{ display: "grid", gap: 16 }}>
				<Field label="Work note" htmlFor="work-note">
					<Textarea
						id="work-note"
						rows={3}
						value={draft}
						onChange={(event) => setDraft(event.target.value)}
					/>
				</Field>
				<Button disabled={!draft.trim()} onClick={addNote}>
					Add work note
				</Button>
				{savedId !== null && (
					<NotificationMessage
						key={savedId}
						autoDismiss={3000}
						onDismiss={() => setSavedId(null)}
					>
						Work note added.
					</NotificationMessage>
				)}
			</CardBody>
			{notes.length > 0 && (
				<CardFooter>
					<ul
						style={{ margin: 0, padding: 0, listStyle: "none", width: "100%" }}
					>
						{notes.map((note) => (
							<li key={note.id} style={{ padding: "8px 0" }}>
								<div
									style={{ fontSize: 12, color: "var(--ds-text-secondary)" }}
								>
									{note.time}
								</div>
								{note.text}
							</li>
						))}
					</ul>
				</CardFooter>
			)}
		</Card>
	);
}
```
</ComponentPreview>

Or have your AI assistant build it:

```text
Using @servicenow/ui-react, build a screen that shows an incident form. Import
each component from its own entry, such as @servicenow/ui-react/Button. Open
the docs page for every component you use and follow its example.
```

For more prompts and what to check afterwards, see
[Build with AI](/ui/pr-preview/pr-328/docs/react/ai-development).

## 4. Work with records [#4-work-with-records]

For record forms and lists, use the platform components. In table mode, they
load a table's fields and records from the instance your app runs on, so you
don't define them yourself.

<Cards>
<Card title="NowForm" href="/docs/react/components/now-form" description="Loads a record, renders a form from its table's fields, and saves it." />

<Card title="NowList" href="/docs/react/components/now-list" description="Lists a table's records, with a toolbar, column filters, and a pager." />
</Cards>