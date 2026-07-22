# `@servicenow/react-components` eval harness

A skill/agent eval for the React component library. It loads the library's agent guide (`AGENTS.md`) as the
system prompt, asks a model to build a component from a realistic prompt, then
grades the generated code on four axes and composites a score.

The whole point of the design: **generated code that does
`import { NowSchemaForm } from "@servicenow/react-components"` is graded against
the real, un-published workspace package — no `npm publish`, no registry, no
`pnpm link`.** Resolution happens through a Vite alias to `packages/react/src`
(the same mechanism Storybook and the interaction tests already rely on).

## Scoring

```
composite = 0.2·compile + 0.3·assertions + 0.3·interaction + 0.2·rubric
```

(weights in `config.js`; renormalized over whichever axes were graded)

- **compile** (0/100) — `vite build` over the generated component with
  `@servicenow/react-components` aliased to local `src`. Catches unresolved
  imports and missing/renamed exports against the real public API.
- **interaction** (0/100) — the component is materialized as a CSF3 story with
  the prompt's `play()` assertion and run through `vitest.storybook.config.ts`
  (Playwright/Chromium). Executable behaviour against the real library.
- **assertions** (0–100) — LLM judge, pass-rate over shared
  (`*-assertions.json`) + per-prompt `assertions[]`.
- **rubric** (0–100) — LLM judge against `react-components.json`.

## Usage

```bash
cd eval

# Preview what would run — no LLM, no cost
node cli.js run --dry-run

# Verify the deterministic graders against a local component (no LLM)
node cli.js grade-fixture --file fixtures/sample-generated.tsx --prompt 1
node cli.js grade-fixture --file fixtures/sample-generated.tsx --prompt 1 --skip-interaction  # compile only, fast

# Full run (uses the `claude` CLI by default — your Claude Code auth, no API key)
node cli.js run                       # all prompts
node cli.js run --prompts 1           # one prompt
node cli.js run --skip-interaction    # skip the browser axis (faster)

# Measure the guide's uplift: run once with the skill, once bare
node cli.js run --prompts 1                 # with AGENTS.md
node cli.js run --prompts 1 --baseline none # bare prompt
```

Results are written to `results/<runId>.json` (gitignored).

## Adding prompts

Edit `suites/react-components/prompts.json`. Each prompt:

```json
{
  "id": 4,
  "name": "typeahead-reference",
  "difficulty": "medium",
  "text": "Build a React component that ...",
  "assertions": ["api: imports X from @servicenow/react-components", "..."],
  "play": "await waitFor(() => expect(canvas.getByRole('combobox')).toBeInTheDocument());"
}
```

`play` runs inside the story with `canvas` (Testing Library `within`),
`expect`, `userEvent`, `waitFor` in scope. Omit it for a render-only smoke test.

## Extending

- **Higher-fidelity compile gate** — swap the `vite build` resolution check for
  a `tsc --noEmit` pass to get full type-checking of generated code.
- **Test the published artifact shape** — point the alias at `dist` instead of
  `src` (requires `pnpm --filter @servicenow/react-components build` first).
- **A/B and reporting** — the karuna `comparator.js` and `reporter.js` are
  drop-in compatible with the result JSON if you want win/loss/tie + markdown.
