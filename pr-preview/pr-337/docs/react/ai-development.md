# Build with AI (/ui/pr-preview/pr-337/docs/react/ai-development)

A coding agent writes better code with this library when it reads the docs
instead of guessing from memory. This page covers where to point it and what
to tell it.

## Give your agent the docs [#give-your-agent-the-docs]

Every page is published as plain Markdown, with no site chrome around it.

| What | Where | Use it for |
| --- | --- | --- |
| Index | [`/llms.txt`](/ui/pr-preview/pr-337/llms.txt) | A map of every page with a one-line summary. Start here. |
| Everything | [`/llms-full.txt`](/ui/pr-preview/pr-337/llms-full.txt) | The whole site in one file. Large, so use it for tools that take a file rather than for a prompt. |
| React only | [`/docs/react/llms-full.txt`](/ui/pr-preview/pr-337/docs/react/llms-full.txt) | The React section on its own. |
| One page | Add `.md` to a page URL, such as [`/docs/react/getting-started.md`](/ui/pr-preview/pr-337/docs/react/getting-started.md) | A single component or guide. |

The index is the right default. The agent reads it, then opens only the pages
for the components it uses. That keeps its context small.

The package also ships the docs for its version. An agent that works offline can
start at `node_modules/@servicenow/ui-react/AGENTS.md`, which links the
[Quick start for apps](/ui/pr-preview/pr-337/docs/react/quick-start) and the docs index.

### A prompt to start with [#a-prompt-to-start-with]

```text
Read https://servicenow.github.io/ui/pr-preview/pr-337/llms.txt before you write code with
@servicenow/ui-react. It links every docs page as Markdown. Open the page for
each component you use and follow its examples.
```

## Add the rules to your project [#add-the-rules-to-your-project]

Most agents read a project file on every run, such as `AGENTS.md` or
`CLAUDE.md`. Put the lasting rules there so you don't repeat them in each
prompt:

```md
## UI components

- Build UI with `@servicenow/ui-react`. Read the docs index first:
  https://servicenow.github.io/ui/pr-preview/pr-337/llms.txt
- Import each component from its own entry, such as
  `@servicenow/ui-react/Button`. Don't import from the package root unless the
  docs say to.
- To show or edit a record, use `NowForm` or `NowList` with a `table` before
  you build one by hand.
- Style with the `--ds-*` design tokens. Don't hardcode colors or spacing.
- Label every input and give every icon-only button an `aria-label`.
```

## What to tell the agent [#what-to-tell-the-agent]

These are the mistakes that come up most when an agent builds with the
components. Each one links to the page that explains it.

- **Import paths.** Each export comes from one entry, and some exports must
  come from the same entry to share context. See
  [Import paths](/ui/pr-preview/pr-337/docs/react/import-paths).
- **Styled or unstyled.** Pick one build per component. The unstyled build
  keeps the behavior and the `ds-*` class names and drops the CSS. See
  [Styling](/ui/pr-preview/pr-337/docs/react/styling).
- **Records.** `NowForm` fetches, renders and saves a record. `NowList` fetches
  and shows records with filters and paging. An agent that builds either from
  base components has to redo all of that.
- **Accessibility.** The components handle focus and keyboard behavior. Labels
  and names are still yours. See [Accessibility](/ui/pr-preview/pr-337/docs/react/accessibility).

## Setting up a new app [#setting-up-a-new-app]

To install the package and build a first screen with an agent, use the prompts
in [Getting started](/ui/pr-preview/pr-337/docs/react/getting-started).

## Check what it built [#check-what-it-built]

Review agent-written UI the way you would review any other change:

- Run the typechecker. The components ship their types, and a wrong prop is
  usually a type error.
- Open the code in the [playground](/ui/pr-preview/pr-337/playground) to see it render without
  setting up an app.
- Compare it with the matching page's example. If the agent invented a prop,
  the page's props table won't list it.