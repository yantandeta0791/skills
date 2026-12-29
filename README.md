# skills

A curated, opinionated set of skills for AI coding agents — a staged delivery pipeline plus the craft skills that support it.

Distilled from three sources that each solved a different part of the problem: [mattpocock/skills](https://github.com/mattpocock/skills) (the SDLC pipeline and engineering craft), [obra/superpowers](https://github.com/obra/superpowers) (process discipline and evidence gates) and [open-gsd/gsd-core](https://github.com/open-gsd/gsd-core) (fresh-context subagents and persistent state). Vetted, merged, renamed, and trimmed so that exactly one skill owns each job.

Runtime-neutral: no skill here names a specific tool. Works with Claude Code, Codex, Gemini CLI, Copilot, Cursor, OpenCode, and anything else that reads `SKILL.md` folders or `AGENTS.md`.

## The pipeline

```
(/discover) → (/wayfinder) → /vision → /blueprint → /roadmap → /refine → /implement → /verify
```

- **`/discover`** — *optional prelude.* Survey an existing codebase: build its interactive knowledge graph with the [Understand-Anything](https://github.com/Egonex-AI/Understand-Anything) plugin's `understand` skill (installed separately), distill the result into a codebase map the rest of the pipeline plans against.
- **`/wayfinder`** — *optional stage 0.* When the destination itself is fogged, map the work as decision tickets — grilling, research, prototype, task — and resolve them one per session until the way is clear.
- **`/vision`** — interrogate the idea until intent, constraints and non-goals are explicit. Nothing gets designed here.
- **`/blueprint`** — turn intent into a technical design: boundaries, seams, data model, risks, one rejected alternative.
- **`/roadmap`** — *optional.* Order epics by risk with real dependency edges. Skip for single-epic work.
- **`/refine`** — cut one epic into vertical, independently shippable items with acceptance criteria that can fail.
- **`/implement`** — build each item in a fresh-context subagent, test-first at the seam agreed in `/blueprint`.
- **`/verify`** — review on two independent axes, standards and spec fidelity, then prove it by running things.

Stages are skippable and the flow runs backwards when it needs to. The size gate is one pull request: work that fits in one goes straight to `/implement` and `/verify`, larger work runs the full pipeline. [WORKFLOW.md](./WORKFLOW.md) is the short rule every runtime loads.

![MVP workflow: size gate, then grill, ADRs, spec issue, tickets, test-first build, review, docs](docs/workflow.svg)

Diagram source: [docs/workflow.archify.json](docs/workflow.archify.json). `/compass` routes when you are not sure where you are.

## State

Everything the pipeline learns lands in one place in the project you are working on:

```
.pipeline/
  REQUIREMENTS.md   decisions (with rationale), vocabulary, open questions
  CODEBASE.md       the codebase map, distilled from the knowledge graph
  MAP.md            the decision map, when work started fogged
  VISION.md         BLUEPRINT.md   ROADMAP.md
  map/              one file per decision ticket
  work/             one file per work item, only when the repo has no GitHub remote
docs/adr/           hard-to-reverse architectural trade-offs
```

The spec and the work items are GitHub issues in the same repo: one `spec` issue from `/blueprint`, then one issue per work item from `/refine`, labelled `grill`, `prototype`, `test` or `execute`.

A fresh agent reads `REQUIREMENTS.md` and knows what was already settled. That is the whole trick.

## Craft skills

Model-invoked — they fire whenever they apply, inside any stage or on their own.

`diagnosing-bugs` · `tdd` · `domain-modeling` · `codebase-design` · `grilling` · `prototype` · `polish` · `research` · `resolving-merge-conflicts` · `writing-docs`

## Install

```bash
git clone https://github.com/yantandeta0791/skills.git
cd skills
node install.mjs
```

Detects installed runtimes and symlinks every skill into each one, so `git pull` updates them all at once.

```bash
node install.mjs --list              # known runtimes and their paths
node install.mjs --target claude     # just one
node install.mjs --dir ~/some/path   # anywhere
node install.mjs --copy              # copy instead of symlink
node install.mjs --dry-run           # show what would happen
```

Runtime skill directories move as tools evolve — the `TARGETS` map at the top of `install.mjs` is meant to be edited.

For agents that read a repo-level instructions file instead of skill folders, point them at [AGENTS.md](./AGENTS.md).

## Design rules

Every skill here follows these, and [`writing-skills`](./skills/meta/writing-skills/SKILL.md) enforces them for new ones.

1. **Evidence before assertions.** Nothing is "working" until it has been run and the output read.
2. **Tool-neutral prose.** Never name a runtime's tool. "Dispatch a subagent", not a specific tool name.
3. **One owner per job.** No two skills compete for the same trigger — that is what makes a curated set better than three installed frameworks.
4. **No coercive framing.** Skills describe when they apply; they do not threaten. Escalating insistence causes defensive skill-spam.
5. **Skip what earns nothing.** Ceremony is the failure mode.

## Credits and licence

MIT. Adapted with thanks from [mattpocock/skills](https://github.com/mattpocock/skills), [obra/superpowers](https://github.com/obra/superpowers) and [open-gsd/gsd-core](https://github.com/open-gsd/gsd-core) — all MIT. `/discover` depends on the [Egonex-AI/Understand-Anything](https://github.com/Egonex-AI/Understand-Anything) plugin (MIT), installed separately.
