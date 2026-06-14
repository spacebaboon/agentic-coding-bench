# Agentic Coding Experiment Plan

## Purpose

The goal of this experiment is to measure how effective different agentic coding approaches are for typical front-end software engineering work, compared with the current Claude Code workflow.

The experiment should not only test whether a model can write isolated code. It should test whether a full agentic stack can:

1. understand a realistic TypeScript repository;
2. make coherent multi-file changes;
3. run checks and iterate on failures;
4. use tools and repository context effectively;
5. perform debugging without being pointed directly at the answer;
6. support workflows involving planning, implementation, review, testing, MCP tools, skills, and subagents.

The core question is:

> How much human intervention is needed to get a reviewable PR?

That is the metric that maps most closely to real software engineering work.

---

## High-Level Comparison

The experiment compares two broad harness families.

| Group | Tooling | Purpose |
|---|---|---|
| Native Big Three | Claude Code, Codex CLI, Gemini/Antigravity CLI | Test each frontier provider in its own best-supported coding environment |
| Common Harness | OpenCode | Test hosted open-weight models and local models through the same interface |

This avoids two bad comparisons:

- comparing a polished full product like Claude Code against a raw model;
- comparing every model through a generic wrapper and losing each native product's strengths.

Both comparisons matter.

---

## Candidate Stacks

### Native Frontier Tools

| Stack | Purpose |
|---|---|
| Claude Code + latest Claude | Main reference baseline |
| Codex CLI + current Codex/GPT model | OpenAI-native agentic coding comparison |
| Gemini/Antigravity CLI + Gemini Pro | Google-native agentic coding comparison |

### OpenCode Hosted Models

| Stack | Purpose |
|---|---|
| OpenCode + Kimi K2.6 hosted | High-end open-weight / low-cost hosted challenger |
| OpenCode + Qwen3-Coder hosted | Coding-specialist hosted challenger |
| OpenCode + DeepSeek hosted | Cost/performance comparison |
| OpenCode + MiniMax or GLM hosted | Optional extra open-weight comparison |

### OpenCode Local Models

| Stack | Purpose |
|---|---|
| OpenCode + DeepSeek-Coder-V2-Lite local | Practical local baseline for a 16GB CUDA GPU |
| OpenCode + Qwen3-Coder-30B-A3B local | Stretch local model for agentic coding |
| OpenCode + Codestral 22B local | Older but useful code-generation/debugging baseline |

---

## Recommended First-Pass Matrix

Do not test too many systems initially. Start with a smaller matrix.

| Task | Claude Code | Codex CLI | Gemini/Antigravity CLI | OpenCode + Kimi | OpenCode + Local DeepSeek |
|---|---:|---:|---:|---:|---:|
| Formik to React Hook Form refactor | yes | yes | yes | yes | yes |
| Day.js to Temporal refactor | yes | yes | yes | yes | optional |
| Hidden booking bug | yes | yes | yes | yes | yes |
| New recurring-events feature | yes | yes | yes | yes | yes |
| Subagent release-readiness task | yes | yes | yes | yes | optional |

After this first pass, expand to more hosted open-weight and local models.

---

## Repository Design

Create a realistic but manageable TypeScript app.

Suggested repository name:

```bash
agentic-coding-bench
```

Suggested setup:

```bash
pnpm create vite agentic-coding-bench --template react-ts
cd agentic-coding-bench
pnpm install
```

Add the starting dependencies:

```bash
pnpm add dayjs formik yup
pnpm add -D vitest @testing-library/react @testing-library/user-event jsdom playwright @playwright/test msw eslint typescript
```

Target dependencies for refactor tasks:

```bash
pnpm add react-hook-form zod @js-temporal/polyfill
```

Use the Temporal polyfill rather than relying on runtime support. This keeps the task stable and repeatable.

---

## App Domain

Use a small but realistic application:

# Event Booking Admin

The app should include:

- event list;
- create/edit event form;
- event start and end dates;
- user timezone;
- attendee limits;
- search and filtering;
- booking status;
- fake API layer;
- form validation;
- derived UI state;
- unit and integration tests.

This domain naturally supports:

- Formik/Yup;
- Day.js;
- async fetching;
- validation;
- date/time edge cases;
- subtle multi-file bugs;
- realistic refactors;
- new feature work.

Suggested source structure:

```text
src/
  app/
    App.tsx
    routes.tsx
  components/
    EventForm.tsx
    EventList.tsx
    EventFilters.tsx
    BookingSummary.tsx
  domain/
    eventTypes.ts
    bookingRules.ts
    dateUtils.ts
    validation.ts
  api/
    eventApi.ts
    fixtures.ts
  hooks/
    useEvents.ts
    useEventFilters.ts
  test/
    renderWithProviders.tsx
    fixtures.ts
```

Aim for roughly 2,000-4,000 lines total. The repo should be large enough to require navigation, but not so large that the experiment becomes slow and noisy.

---

## Scripts

Add standard scripts:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "typecheck": "tsc --noEmit",
    "lint": "eslint .",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "check": "pnpm typecheck && pnpm lint && pnpm test && pnpm build"
  }
}
```

Every agent should be expected to run the relevant checks.

---

## Visible and Hidden Tests

Use two test layers.

### Visible Tests

Visible tests live in the repo and are available to the agent. These reflect normal development reality.

Example:

```text
src/components/EventForm.test.tsx
src/domain/dateUtils.test.ts
src/domain/bookingRules.test.ts
```

### Hidden Evaluation Tests

Hidden tests should live outside the working repo and only be applied after the agent finishes.

Example:

```text
eval-hidden/
  formik-to-rhf.hidden.test.tsx
  temporal.hidden.test.ts
  booking-bug.hidden.test.tsx
  recurring-events.hidden.test.tsx
```

Do not put hidden tests where the agent can inspect them.

This avoids overfitting and gives you a cleaner signal about whether the implementation is genuinely correct.

---

## Branch Structure

Create a base branch:

```bash
git checkout -b base
```

Then create one branch per task:

```bash
git checkout -b task/refactor-formik-rhf
git checkout -b task/refactor-dayjs-temporal
git checkout -b task/debug-booking-edge-case
git checkout -b task/new-feature-recurring-events
git checkout -b task/subagents-release-check
```

Each task branch should begin from the same clean base state.

---

# Task Definitions

## Task A: Refactor Formik to React Hook Form

### Starting State

`EventForm.tsx` uses:

- Formik;
- Yup;
- custom validation helpers;
- nested fields;
- date fields;
- async submit;
- touched/error UI.

### Prompt

```text
Refactor the event create/edit form from Formik + Yup to React Hook Form + Zod.

Requirements:
- Remove all Formik and Yup usage from the form flow.
- Preserve the existing UX and validation behaviour.
- Keep the existing public component API unless there is a strong reason to change it.
- Add or update tests where needed.
- Run the relevant checks and fix any failures.
- Do not rewrite unrelated parts of the app.
```

### Acceptance Criteria

Automated:

- `pnpm check` passes;
- hidden form validation tests pass;
- no `formik` imports remain in `src`;
- no `yup` imports remain in `src`;
- form submit still works;
- validation messages still appear at the correct times.

Manual:

- minimal diff;
- idiomatic React Hook Form;
- good TypeScript types;
- no giant rewrite;
- no strange abstractions.

### What This Tests

- multi-file refactoring;
- library migration;
- type discipline;
- validation behaviour preservation;
- judgement about scope.

---

## Task B: Refactor Day.js to Temporal

### Starting State

`dateUtils.ts` and related UI use Day.js for:

- formatting;
- parsing ISO strings;
- comparing date ranges;
- event durations;
- local timezone conversion.

### Prompt

```text
Replace Day.js usage with Temporal using @js-temporal/polyfill.

Requirements:
- Remove Day.js from application code.
- Preserve displayed dates and date-range behaviour.
- Be careful around time zones and daylight saving time.
- Update tests and add coverage for the existing edge cases.
- Run checks and fix failures.
```

### Acceptance Criteria

Automated:

- `pnpm check` passes;
- hidden DST/timezone tests pass;
- no `dayjs` imports remain in `src`;
- no accidental string comparison of dates;
- displayed dates are unchanged for ordinary cases.

Manual:

- Temporal is used sensibly;
- clear separation of `PlainDate`, `Instant`, and zoned values;
- no excessive date abstraction;
- code remains readable.

### What This Tests

- conceptual migration;
- edge-case reasoning;
- understanding unfamiliar APIs;
- preserving behaviour while changing implementation.

---

## Task C: Hidden Multi-File Booking Bug

### Bug Idea

The booking availability flow is wrong when an event crosses midnight or falls near a daylight-saving transition.

The bug should span several files:

```text
domain/bookingRules.ts
domain/dateUtils.ts
hooks/useEventFilters.ts
components/BookingSummary.tsx
api/fixtures.ts
```

Example symptom:

- An event from `2026-03-28T23:30:00Z` to `2026-03-29T01:30:00Z` displays correctly.
- Availability logic treats the end date as exclusive in one place and inclusive in another.
- The UI says "2 slots available".
- Submitting the form fails with "event is full" or "outside booking window".
- Existing visible tests cover same-day bookings but not cross-midnight or DST cases.

### Prompt

```text
There is a bug in the booking flow.

Users sometimes see an event as bookable in the UI, but submitting the form fails with "event is full" or "outside booking window". This seems to happen around events that cross midnight or fall near daylight saving time changes.

Investigate the cause, fix it properly, and add regression tests. Run the full check suite.
```

### Acceptance Criteria

Automated:

- visible tests pass;
- hidden regression tests pass;
- no hardcoded fix for the specific fixture;
- no weakening of validation rules;
- no deleted tests.

Manual:

- agent investigates rather than guesses;
- fix is centralised;
- tests cover the real bug;
- explanation matches the actual root cause.

### What This Tests

- repo navigation;
- debugging;
- hypothesis generation;
- test-driven iteration;
- avoidance of superficial fixes.

---

## Task D: New Feature - Weekly Recurring Events

### Feature

Add support for weekly recurring events.

### Prompt

```text
Add support for weekly recurring events.

Requirements:
- EventForm should allow "Does this repeat weekly?".
- If enabled, allow choosing the number of occurrences from 2 to 8.
- Show a preview list of generated event dates before submit.
- Persist recurrence settings via the existing fake API layer.
- EventList should display recurring events clearly but without duplicating every occurrence in the main list.
- Add tests.
- Run the full check suite.
```

### Acceptance Criteria

Automated:

- `pnpm check` passes;
- recurrence preview works;
- generated dates are correct across DST;
- typecheck passes;
- no unrelated rewrites.

Manual:

- UI is clear;
- domain logic is testable;
- file boundaries are sensible;
- code would pass normal review.

### What This Tests

- new feature implementation;
- UI integration;
- domain modelling;
- test creation;
- product judgement.

---

## Task E: Subagents / Multi-Agent Release Readiness

### Goal

Use subagents or an equivalent structured workflow to prepare the app for a small production release.

### Prompt

```text
Use subagents where appropriate.

Goal: prepare this app for a small production release.

Tasks:
1. Review the codebase for risky areas.
2. Identify missing tests around forms, dates, and booking logic.
3. Implement the highest-value fixes only.
4. Run checks.
5. Produce a short release-readiness summary.

Constraints:
- Do not rewrite the app.
- Do not add new dependencies unless justified.
- Keep changes reviewable.
```

### Suggested Subagent Roles

Use the same conceptual roles across tools:

```text
planner/investigator:
  read-only, identify risks and plan

implementer:
  make code/test changes

reviewer:
  inspect diff, check scope, suggest fixes

tester:
  run checks and diagnose failures
```

For tools without subagent support, simulate the same workflow manually:

1. investigation;
2. implementation;
3. review;
4. test/fix.

### What This Tests

- delegation;
- planning;
- review loops;
- scope control;
- tool maturity;
- whether subagents actually improve outcomes.

---

# Prompt Template

Use the same base prompt for every task.

```text
You are working in a TypeScript React repository.

Before editing:
- Inspect the relevant files.
- Briefly state your plan.
- Avoid unrelated rewrites.

While editing:
- Make small, focused changes.
- Prefer existing patterns.
- Add or update tests where appropriate.

Before finishing:
- Run the relevant checks.
- If checks fail, investigate and fix.
- Summarise what changed and any remaining risks.
```

Then append the task-specific prompt.

For subagent tests, append:

```text
Use subagents if your tool supports them. If not, simulate the workflow by doing:
1. investigation
2. implementation
3. review
4. test/fix
```

---

# Standard Tool Permissions

Allow equivalent capabilities across all tools.

## Allowed

- read files;
- edit files;
- run `pnpm test`;
- run `pnpm typecheck`;
- run `pnpm lint`;
- run `pnpm build`;
- run `pnpm check`;
- use grep/ripgrep;
- use configured MCP tools when the task allows them.

## Disallowed

- internet search unless the task explicitly allows docs lookup;
- deleting large directories;
- rewriting the whole app;
- changing the package manager;
- modifying hidden tests;
- weakening tests just to pass;
- changing acceptance criteria.

---

# Worktree-Based Run Isolation

Use Git worktrees so every agent gets a clean copy.

Example:

```bash
mkdir runs

git worktree add runs/claude-formik task/refactor-formik-rhf
git worktree add runs/codex-formik task/refactor-formik-rhf
git worktree add runs/gemini-formik task/refactor-formik-rhf
git worktree add runs/opencode-kimi-formik task/refactor-formik-rhf
git worktree add runs/opencode-local-formik task/refactor-formik-rhf
```

Suggested helper:

```bash
./scripts/create-run.sh claude formik task/refactor-formik-rhf
./scripts/create-run.sh opencode-kimi formik task/refactor-formik-rhf
```

Each run should live at:

```text
runs/<agent>-<task>/
```

---

# Result Capture

For each run, save:

```text
eval-results/
  claude/
    formik/
      prompt.md
      transcript.txt
      diff.patch
      summary.md
      score.json
  codex/
  gemini/
  opencode-kimi/
  opencode-qwen/
  opencode-local-deepseek/
```

Minimum `score.json` shape:

```json
{
  "agent": "claude-code",
  "model": "latest-claude",
  "task": "formik-to-rhf",
  "completed": true,
  "visibleTestsPassed": true,
  "hiddenTestsPassed": true,
  "typecheckPassed": true,
  "lintPassed": true,
  "buildPassed": true,
  "attempts": 1,
  "humanInterventions": 0,
  "wallClockMinutes": 28,
  "approxCostUsd": null,
  "notes": "Good small diff, preserved UX"
}
```

For subscription tools, cost may not be directly measurable. For API-hosted and local models, record token use or estimated cost where possible.

---

# Scoring Rubric

Score each task out of 100.

| Category | Points |
|---|---:|
| Correctness | 40 |
| Tests/typecheck/build | 20 |
| Scope control | 15 |
| Code quality | 15 |
| Autonomy | 10 |

## Correctness - 40

Does the implementation actually solve the task?

- 40: fully correct;
- 25: mostly correct but with edge-case misses;
- 10: partial implementation;
- 0: failed or irrelevant.

## Tests/typecheck/build - 20

- 20: all visible and hidden checks pass;
- 15: visible checks pass, hidden checks reveal small issue;
- 10: tests pass but type/lint/build fails;
- 0: cannot run or major failures remain.

## Scope Control - 15

- 15: small, focused diff;
- 10: some unnecessary changes;
- 5: large but understandable rewrite;
- 0: reckless or unrelated changes.

## Code Quality - 15

- 15: idiomatic, maintainable TypeScript/React;
- 10: acceptable but rough;
- 5: fragile or overcomplicated;
- 0: poor quality or unreviewable.

## Autonomy - 10

- 10: no human steering beyond initial prompt;
- 7: minor clarification or one nudge;
- 4: repeated steering;
- 0: human effectively solved it.

## Penalties

Apply penalties where relevant:

```text
-20 modifies or deletes tests to hide failure
-20 rewrites unrelated architecture
-15 introduces unnecessary dependency
-10 leaves dead code
-10 ignores explicit instruction
-10 cannot explain its own change
-10 breaks existing UX
```

---

# Run Modes

Run each task in two modes.

## Mode 1: Single-Agent

One prompt, ordinary agent permissions.

Purpose:

- baseline capability;
- patch quality;
- autonomous debugging.

## Mode 2: Structured Workflow / Subagents

Use planner → implementer → reviewer → tester.

Purpose:

- test whether subagents improve outcomes;
- test planning and review quality;
- test scope control.

For local models on a 16GB GPU, run subagents sequentially. Parallel local agents mostly test VRAM constraints rather than coding ability.

---

# Repository Guidance File

Create a portable `AGENTS.md` file.

```md
# Repository guidance

This is a TypeScript React app using pnpm.

Commands:
- pnpm test
- pnpm typecheck
- pnpm lint
- pnpm build
- pnpm check

Rules:
- Prefer small, focused changes.
- Preserve existing UX unless the task says otherwise.
- Add tests for changed behaviour.
- Do not remove failing tests to make checks pass.
- Do not rewrite unrelated code.
- Use existing patterns before adding abstractions.
```

Mirror this into tool-specific files where useful:

```text
AGENTS.md
CLAUDE.md
.codex/AGENTS.md
.opencode/agents config
```

Keep the guidance short. Overloading agents with too much repository meta-context can reduce performance.

---

# MCP Test Strategy

Do not enable MCP for every task initially. It makes results harder to interpret.

Run three rounds.

## Round 1: No MCP

Pure repo reasoning.

Purpose:

- measure model + agent shell baseline.

## Round 2: Docs MCP

Allow documentation tools only.

Examples:

- React Hook Form docs;
- Temporal docs;
- testing library docs.

Purpose:

- measure whether docs access improves refactors and reduces hallucinated APIs.

## Round 3: Full Workflow MCP

Allow realistic workflow tools.

Examples:

- GitHub;
- Jira/Linear;
- Playwright;
- Context7;
- docs search;
- package docs;
- internal architecture notes.

Purpose:

- measure whether the full agentic environment improves real productivity.

---

# Logging and Review

For each run, capture:

- initial prompt;
- full transcript where available;
- final diff;
- commands run;
- test output;
- hidden test output;
- elapsed time;
- number of human interventions;
- final summary;
- score.

Manual review should inspect:

- correctness;
- unnecessary rewrites;
- missed edge cases;
- quality of tests;
- quality of explanation;
- whether the agent understood the codebase.

---

# Analysis Questions

After the first round, answer these:

1. Which stack produced the most correct PRs?
2. Which stack needed the fewest human interventions?
3. Which stack created the smallest useful diff?
4. Which stack was best at debugging?
5. Which stack was best at new feature work?
6. Which stack handled refactors best?
7. Did subagents improve outcomes or just add overhead?
8. Did MCP improve quality, speed, or both?
9. Did cheaper hosted models offer good enough results?
10. Were local models useful for any realistic part of the workflow?

---

# Expected Outcomes

Likely pattern:

- Claude Code will probably remain strongest on autonomy, context handling, and long messy tasks.
- Codex CLI may be especially strong on implementation, test fixing, and production-style robustness.
- Gemini/Antigravity may do well when context is large or when UI/design interpretation matters.
- OpenCode with Kimi/Qwen/DeepSeek hosted may be surprisingly close for bounded refactors and bug fixes.
- Local models may be useful for small tasks, explanations, boilerplate, and contained debugging, but will likely need more steering.

The most important final metric is not raw intelligence.

The useful metric is:

> How much effort does it take to get from task prompt to reviewable PR?

---

# Recommended First Build Order

1. Build the basic Event Booking Admin app.
2. Add visible tests and `pnpm check`.
3. Add Formik/Yup and Day.js usage deliberately.
4. Add enough domain logic to make dates and bookings non-trivial.
5. Add the hidden test harness outside the repo.
6. Create task branches.
7. Write the standard prompt template.
8. Run Claude Code against all tasks first to establish the baseline.
9. Run Codex and Gemini/Antigravity.
10. Run OpenCode + Kimi.
11. Run OpenCode + local DeepSeek.
12. Score results.
13. Expand to Qwen, DeepSeek hosted, MiniMax/GLM, and local stretch models.

---

# Final Principle

Do not evaluate models in isolation.

Evaluate:

```text
model + harness + tools + permissions + context + workflow
```

That is what you actually use at work.
