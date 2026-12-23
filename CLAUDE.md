# Skills and code comments

## Skills

`.claude/settings.json` enables the `iceberg`, `writing-skills`, and `react-useeffect`
plugins. Claude Code asks you to install them when you trust this folder.

- Use these skills on every prose change: pages in `packages/react/docs/`, READMEs,
  `CONTRIBUTING.md`, JSDoc that `docs:generate` reads, PR descriptions, and commit bodies.
  - Write with `writing-skills:google-dev-docs`.
  - Write procedures, steps, and warnings with `writing-skills:asd-ste100`.
  - Before you finish, run `iceberg:score` on the changed prose. Fix each violation
    it reports, or run `iceberg:edit`.
- Apply `react-useeffect` to each React component and hook that you write or change. Do
  not rewrite a `useEffect` that the change does not touch.

## Code comments

- Do not add code comments. Make the code state its intent: descriptive names for
  values, functions, and types; small functions; early returns; types that make invalid
  states impossible.
- Add a comment only when the code cannot state the fact. Examples: a workaround for an
  external bug (link the issue), a constraint from a browser, platform, or spec that the
  code does not show, a required lint or type suppression. Keep it to one line.
- JSDoc on public props that `docs:generate` reads is documentation, not a comment. Keep
  it to one short sentence for each prop.
- Do not write comments that restate the code, record history ("was X", "now Y"), or
  leave a TODO.
- When you change code, remove the comments that the change makes false or unnecessary.
- Before you add a `biome-ignore` or `@ts-expect-error`, look for a code shape that does
  not need it.

# Code review rules

These rules come from review comments in past PRs that the authors accepted and acted
on. The comments came from human reviewers and the Copilot PR reviewer bot. Apply the
rules when you review or write code in this repo.

## CI / scripts

- Root/package `pnpm` scripts that fan out with `-r` (for example, `pnpm -r test`) must use
  `--if-present` unless every workspace package is guaranteed to implement that script.
  A missing script in any one package fails the whole run. (PR #47)
- A "full gate" script (for example, `nuke`, `ci`) must still run the complete build + typecheck +
  lint + test pipeline. If CI is split into separate jobs/scripts (for example, build/typecheck/lint
  vs. test), update every script that claims to be the full gate so it still chains all of
  them — don't silently drop a step. (PR #20, PR #70)
- Don't hardcode values in workflows that are already available dynamically (for example, repo name,
  base paths) if a templated/context value exists and won't drift. (PR #70/#71 — judge
  case-by-case, since an absolute vs. relative path fix here was PR-specific)

## Comments and docs

- Code comments that name a specific script, command, or config value (for example,
  `pnpm test:storybook`) must match the actual script name in `package.json` exactly. When
  renaming a script, grep for and update every comment/doc that references the old name.
  (PR #70 — this exact mismatch was flagged 5 separate times in one PR)
- A comment describing current behavior (for example, "this still logs to the Actions panel") must
  reflect the actual current configuration, not stale prior behavior. Update or remove
  comments that no longer match the config next to them. (PR #70)
- Don't leave outdated limitation/TODO notes in place after the limitation is resolved.
- README/doc prose should end sentences with terminal punctuation. (PR #74, minor but flagged)

## Test/story code hygiene

- Remove unused imports before merging — no dead imports even in test files. (PR #47)
- When demo/fixture data changes (for example, a sample user's name), update every inline
  code snippet or copy-paste example that still references the old value, not just the
  primary fixture source. (PR #74)
- Don't cast a DOM query result (`querySelector(...) as HTMLInputElement`) without asserting
  it's non-null first — a selector that stops matching should fail with a clear assertion
  error, not a null-deref inside a later call. (PR #70)
- Custom-rendered interactive elements in demos/stories must be accessible:
  - Inputs need an associated `<label htmlFor=...>` or `aria-label`, not just visual styling.
  - A `<div>`/non-semantic element used as a click target needs keyboard support
    (role, tabIndex, key handler) — not just `onClick`. (PR #70, PR #74)

## Config duplication

- Before adding a new root-level config (for example, a root `vitest.config.ts`) that overlaps with
  existing package-level configs, check whether the duplication can be reduced (import/extend
  rather than copy). If the tool can't share config across levels, say so explicitly in review
  rather than leaving duplicated blocks unaddressed. (PR #62)
- When removing a dependency/catalog entry from one place (for example, a lockfile), check for and
  remove matching entries elsewhere (for example, `pnpm-workspace.yaml` catalog) so they don't
  reappear or cause churn on the next install. (PR #74)

## Component anatomy

Multi-part component pages have an `## Anatomy` section, between `## Basic usage` and
`## Props`, built from `packages/react/docs/anatomy/<Component>.anatomy.ts`. The SVG in
`docs/anatomy/` and the part tree are build output. So is the first line under each
exported part's `### ` heading in Props: what the part renders, its class, and its note.
Never edit them by hand.

- When a change touches a component that has a definition (its parts, classes,
  nesting, props, references, or layout), update the definition in the same change.
  Run `pnpm --filter @servicenow/ui-react run docs:generate` and commit the
  definition, the SVG, and the page together.
- CI catches a renamed or removed part, a changed element, class, or role, a part
  moved to another parent, and a broken reference (`docs/anatomy/anatomy.test.tsx`).
  It also catches a renamed prop (`docs:typecheck`, via `satisfies` on every `props`
  list) and stale output (`docs:check`).
- CI does not catch a new exported part, a new prop that affects a part, a CSS change
  that moves things (box coordinates are hand-placed), or a wrong note. Check these by
  hand on every change to a component that has a definition.
- After changing coordinates or labels, render the SVG in Chrome in light and dark
  (`rsvg-convert` ignores the theme variables). Ask the user to review the render
  before committing.
- A definition lists only the parts you write: the exported parts and companions such as
  `NowField`. Draw what a component renders for you (overlays, chevrons, check marks) as
  shapes, without a part or a label.
- NowForm and its field (`NowForm.anatomy.ts`, `NowFormField.anatomy.ts`) are the
  exception. They also list the parts the form renders, because the form builds most of
  its markup itself. The tree and the SVG show such a part by the exported component that
  renders it (`component`, such as `FormMessages`), else by its element and class. The
  structure test checks that `component` is exported.
- A new definition also needs a fixture, `docs/anatomy/<Component>.fixture.tsx`, that
  renders the component open, with `data-anatomy` on each exported part, plus
  `## Anatomy` and the `MARKDOWN-AUTO-DOCS` block in the page, right before `## Props`.
