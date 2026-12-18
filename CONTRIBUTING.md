# Contributing to ServiceNow UI

> [!NOTE]
> We're not accepting outside contributions yet. This guide is for the core
> team. It will expand when the project opens to the community.

## Requirements

- Node.js 22.22 or later. `.nvmrc` pins 22.22.3.
- pnpm 9.

## Setup

```bash
pnpm install
```

`pnpm install` also points Git at `.githooks/`. The pre-commit hook runs Biome
on staged files and stages any fixes it makes.

## Repository layout

| Path | Contents |
| --- | --- |
| [`packages/sdk`](./packages/sdk) | `@servicenow/ui-sdk`, the framework-neutral core. |
| [`packages/react`](./packages/react) | `@servicenow/ui-react`, the React adapter and its Radix components. |
| [`packages/ink`](./packages/ink) | `@servicenow/ui-ink`, the terminal adapter. |
| [`apps/docs`](./apps/docs) | The documentation site (Fumadocs). |
| [`examples`](./examples) | Example now-sdk apps and a terminal CLI. |

## Commands

| Command | What it does |
| --- | --- |
| `pnpm build` | Build every package. |
| `pnpm typecheck` | Type-check every package. |
| `pnpm lint` | Lint with Biome. |
| `pnpm check` | Format and lint with Biome, and apply safe fixes. |
| `pnpm test` | Run unit and interaction tests. |
| `pnpm ci` | Run the build, typecheck, lint, and docs check (no tests). |
| `pnpm ci:checks` | Run the typecheck, lint, and docs check without building (needs the packages built). |

## Running things locally

| Task | Command |
| --- | --- |
| Storybook (React) | `pnpm --filter @servicenow/ui-react storybook` |
| Docs site | `pnpm --filter @servicenow/ui-docs dev` |
| An example app | `pnpm --filter list-form-app dev` |
| The terminal CLI example | `pnpm --filter user-profile-cli start` |

Example apps need a ServiceNow instance and now-sdk credentials.

## Pull request titles

Write each pull request title as `type(scope): summary`, for example
`fix(react): keep dependent choices correct after a field remounts`. The scope
is optional. The title becomes the commit message on `master`. It also sets
the label that places the change in the release notes.

| Type | Release notes section |
| --- | --- |
| `feat`, `perf` | Features |
| `fix` | Fixes |
| `docs` | Documentation |
| `chore`, `ci`, `refactor`, `build`, `test`, `style`, `revert` | Left out |

To mark a breaking change, add `!` after the type or scope, for example
`feat(sdk)!: rename the instance option`. The change then appears under
Breaking changes, whatever its type.

Write the summary for a user of the library. Describe the change a user sees.

## Working with AI agents

Agents should read [`AGENTS.md`](./AGENTS.md) first. It covers the repo's
conventions and architecture.
