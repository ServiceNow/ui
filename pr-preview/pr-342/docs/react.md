# Introduction (/ui/pr-preview/pr-342/docs/react)

ServiceNow UI is a component library for building apps on ServiceNow. It
ships two kinds of components:

- **Base components** such as Button, Select, Dialog and Tabs, built on Radix
  UI and styled with ServiceNow's Horizon design tokens.
- **Platform components** such as `NowForm` and `NowList`. Point them at a
  table and they fetch the schema and records, render them, and save changes.

## Packages [#packages]

| Package | What it is |
| --- | --- |
| `@servicenow/ui-react` | The React components. Start here. |
| `@servicenow/ui-sdk` | The framework-neutral logic the React components are built on. Use it directly only to build a new adapter. |

## Styled or unstyled [#styled-or-unstyled]

Every component comes in two builds:

- `@servicenow/ui-react` includes Horizon styles, which load automatically
  when you import a component.
- `@servicenow/ui-react/unstyled` ships the same components with no CSS, for
  apps that bring their own styles.

## Using an AI assistant [#using-an-ai-assistant]

Every page is available as markdown for AI tools. Add `.md` to any page URL,
or point your assistant at [`/llms.txt`](/ui/pr-preview/pr-342/llms.txt) for the full index. See
[Build with AI](/ui/pr-preview/pr-342/docs/react/ai-development) for the rest.

## Try it in the playground [#try-it-in-the-playground]

The [playground](/ui/pr-preview/pr-342/playground) runs the components in your browser, with an
editor next to a live preview. Start from a template, such as an incident
form, an incident list, or a service dashboard, and change the code to see what
happens. Templates you create are saved in your browser.