# Agentic Coding Bench

A practical benchmark for testing agentic coding tools against realistic TypeScript front-end engineering tasks.

This repository is intended to answer a specific question:

> How effective are agentic coding approaches other than the latest Claude Code for the kind of work I actually do?

The benchmark is not focused on isolated code-generation prompts. It is designed to test complete coding workflows: repo exploration, tool use, file editing, test execution, debugging, refactoring, new feature work, MCP-style context, skills, and subagents.

The main outcome is not a model score in the abstract. The main outcome is:

> How much human intervention is needed to get from task prompt to reviewable PR?

## Idea and rationale
The latest and greatest frontier model seems to be increasingly expensive, and this is a risk for business as well as personal use. But what if there are cheaper alternatives which are good enough, for considerably less? The Trump administration blocking of Fable 5 shows that access to the latest frontier models is also a risk. 


## Project shape

This is a Vite, React, and TypeScript app using pnpm.

The app domain is an Event Booking Admin. It includes enough realistic front-end surface area to make agentic coding meaningful:

- event listing
- event creation and editing
- form validation
- booking rules
- date and time handling
- filtering
- a fake in-memory API
- unit and integration tests
- Playwright end-to-end tests

The codebase deliberately includes dependencies and patterns that support realistic migration tasks, including Formik, Yup, React Hook Form, Zod, Day.js, and Temporal.

## Why this exists

Most public model leaderboards do not map cleanly to day-to-day software engineering work. A model can score well on coding benchmarks and still be frustrating inside a real repository. Conversely, a cheaper or smaller model may be good enough for many routine tasks when paired with a capable agentic interface.

This benchmark is intended to compare full stacks:

```text
model + interface + tools + permissions + context + workflow
```

That is the thing a developer actually uses.

## Model categories

The experiment compares three broad categories of models.

### 1. Frontier hosted models

These are the strongest closed or proprietary hosted models, typically used through their native coding tools.

Examples:

- Claude through Claude Code
- OpenAI GPT/Codex models through Codex CLI
- Gemini models through Gemini CLI or Antigravity

These models are expected to perform best overall, especially on ambiguous tasks, long debugging loops, multi-file changes, and tasks that require strong judgement.

### 2. Hosted open-weight or low-cost models

These are models that may be open-weight, cheaper to run, or available through third-party hosted inference providers. They are not necessarily practical to self-host on consumer hardware, but they can be tested through a common agentic interface.

Examples:

- Kimi K2.6
- Qwen Coder models
- DeepSeek models
- MiniMax models
- GLM or Z.ai models
- Gemma 4 31B
- NVIDIA Nemotron models

This category is important because it may offer a better cost-to-performance ratio than the frontier hosted tools. The key question is whether these models are good enough for a large share of normal development work.

### 3. Local models for a 16GB CUDA GPU

These models are intended to run locally on my home gaming PC, usually with quantisation and reduced context. This category is not expected to beat the best hosted systems. It tests whether local models can still be useful for scoped, well-defined coding work, and if there are any particular types of tasks which are fine here.

Examples:

- DeepSeek-Coder-V2-Lite-Instruct
- Qwen3-Coder-30B-A3B-Instruct
- Codestral 22B

Expected strengths:

- small bug fixes
- contained refactors
- code explanation
- boilerplate
- test generation
- local review assistance

Expected weaknesses:

- large repo-wide changes
- long-horizon debugging
- parallel subagents
- heavy tool orchestration
- ambiguous product or architecture decisions

## Interfaces under test

The experiment separates native tooling from common-harness tooling.

### Native Big Three interfaces

These tools are tested in their own best-supported environments:

| Stack | Purpose |
|---|---|
| Claude Code | Baseline and current reference workflow |
| Codex CLI | OpenAI-native CLI comparison |
| Gemini CLI or Antigravity CLI | Google-native CLI comparison |

This answers:

> How good is each frontier provider in its intended coding interface?

### Common interface

OpenCode is used as the common interface for the other two categories:

| Stack | Purpose |
|---|---|
| OpenCode + hosted open-weight model | Cost-sensitive hosted comparison |
| OpenCode + local model | Local coding-agent comparison |

This answers:

> How much of the result comes from the model, and how much comes from the interface?

### Optional focused tools

Aider and Cline may also be useful for secondary tests, but they are not the primary harness for this benchmark.

Aider is useful for controlled patch quality and diff-focused editing. Cline is useful for Plan/Act style workflows, local models, MCP integrations, and IDE-style agentic work. The primary comparison, however, is native CLI tools versus OpenCode.

## Benchmark tasks

The benchmark uses realistic TypeScript front-end tasks.

### Task A: Formik to React Hook Form

Refactor the event create/edit form from Formik and Yup to React Hook Form and Zod.

This tests:

- multi-file refactoring
- library migration
- validation behaviour preservation
- type discipline
- scope control

### Task B: Day.js to Temporal

Replace Day.js usage with Temporal via `@js-temporal/polyfill`.

This tests:

- date/time reasoning
- unfamiliar API use
- edge-case handling
- daylight-saving behaviour
- preserving existing UI output

### Task C: Multi-file booking bug

Fix a bug where the UI shows an event as bookable, but form submission fails around events that cross midnight or fall near a daylight-saving transition.

This tests:

- repository investigation
- debugging
- hypothesis generation
- regression testing
- avoiding superficial fixes

### Task D: Weekly recurring events

Add support for weekly recurring events, including recurrence settings, preview dates, persistence through the fake API, and tests.

This tests:

- new feature work
- UI integration
- domain modelling
- test creation
- product judgement

### Task E: Release-readiness with subagents

Use subagents, or a simulated structured workflow, to review the app for release readiness and implement the highest-value fixes.

Suggested roles:

- planner or investigator
- implementer
- reviewer
- tester

This tests:

- delegation
- planning
- review loops
- scope control
- whether subagents add value or just overhead

## Running the app

Install dependencies:

```bash
pnpm install
```

Start the development server:

```bash
pnpm dev
```

Run the full check suite:

```bash
pnpm check
```

Run individual checks:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm test:e2e
```

## Evaluation approach

Each model and interface should receive the same task prompt and start from a clean working tree.

Recommended run isolation:

```bash
mkdir runs

git worktree add runs/claude-formik task/refactor-formik-rhf
git worktree add runs/codex-formik task/refactor-formik-rhf
git worktree add runs/gemini-formik task/refactor-formik-rhf
git worktree add runs/opencode-kimi-formik task/refactor-formik-rhf
git worktree add runs/opencode-local-formik task/refactor-formik-rhf
```

Each run should capture:

- initial prompt
- transcript where available
- final diff
- commands run
- visible test output
- hidden test output where applicable
- elapsed time
- number of human interventions
- approximate cost where measurable
- final score

Suggested output layout:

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

## Scoring rubric

Each task is scored out of 100.

| Category | Points |
|---|---:|
| Correctness | 40 |
| Tests, typecheck, lint, build | 20 |
| Scope control | 15 |
| Code quality | 15 |
| Autonomy | 10 |

### Correctness

Does the implementation actually solve the task?

### Tests, typecheck, lint, build

Do the visible and hidden checks pass?

### Scope control

Did the agent avoid unrelated rewrites?

### Code quality

Is the solution idiomatic, maintainable TypeScript and React?

### Autonomy

How much human steering was required?

## Penalties

Apply penalties where relevant:

```text
-20 modifies or deletes tests to hide a failure
-20 rewrites unrelated architecture
-15 introduces an unnecessary dependency
-10 leaves dead code
-10 ignores an explicit instruction
-10 cannot explain its own change
-10 breaks existing UX
```

## Run modes

Run each task in two modes.

### Mode 1: Single agent

One prompt, normal tool permissions.

This measures baseline agentic coding ability.

### Mode 2: Structured workflow or subagents

Use a planner, implementer, reviewer, and tester.

This measures whether subagents improve the final result or simply increase overhead.

For local models on a 16GB GPU, subagents should usually be run sequentially. Running them in parallel mostly tests VRAM limits rather than coding quality.

## MCP strategy

MCP tools should not be enabled for every run at first, because they make results harder to interpret.

Recommended stages:

### Round 1: No MCP

Pure repository reasoning.

### Round 2: Documentation MCP

Allow docs lookup for libraries such as React Hook Form, Zod, Temporal, and testing tools.

### Round 3: Full workflow MCP

Allow realistic workflow tools such as GitHub, issue trackers, browser automation, docs search, package docs, or internal architecture notes.

This helps separate model ability from tool-environment quality.

## Standard prompt template

Use a consistent base prompt for every task:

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

## Expected outcomes

The expected result is not that every tool will behave like Claude Code.

Likely outcomes:

- Claude Code remains strongest on autonomy, long-running debugging, context handling, and full-stack agentic workflow.
- Codex CLI may be strong on implementation quality, test fixing, and production-style robustness.
- Gemini or Antigravity may perform well where large context or broad repo comprehension matters.
- OpenCode with hosted Kimi, Qwen, DeepSeek, MiniMax, or Gemma may be surprisingly close on bounded refactors, bug fixes, and new feature work.
- Local models may be useful for small and medium tasks, but will probably need tighter prompts, reduced scope, and more human steering.
- Subagents may help on investigation, review, and test diagnosis, but may not always justify their overhead.
- MCP tools may improve accuracy when tasks involve unfamiliar APIs or external documentation.

## Main questions to answer

After the first round, review the results against these questions:

1. Which stack produced the most correct PRs?
2. Which stack needed the fewest human interventions?
3. Which stack created the smallest useful diff?
4. Which stack was best at debugging?
5. Which stack was best at new feature work?
6. Which stack handled refactors best?
7. Did subagents improve outcomes?
8. Did MCP improve quality, speed, or both?
9. Did cheaper hosted models offer good enough results?
10. Were local models useful for realistic parts of the workflow?

## Final principle

Do not evaluate models in isolation.

Evaluate the complete working system:

```text
model + harness + tools + permissions + context + workflow
```

That is what determines whether an agent is actually useful for software engineering.
