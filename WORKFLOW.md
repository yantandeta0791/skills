# MVP workflow

The goal of every task is a minimum working product: the smallest piece of software that runs, can be deployed, can be tested and can be extended later. Not more.

## Always

- Start with a written plan and a numbered task list. Execute the list in order. The user can change direction at any time; the plan is then rewritten, not dropped.
- Fix the definition of done in the plan: one sentence, plus the exact command or URL that proves it. Stop when that check passes.
- Write the failing test first. Run it and see it fail. Then make it pass. For infrastructure code the test is `terraform test` or an assertion on the plan, and `helm template` plus the policy check.
- Add nothing that the task did not ask for: no extra feature, check, option, abstraction or file. An idea outside the task becomes a GitHub issue labelled `later`.
- Finish one ticket before the next: red, green, review, close.

## Size gate

Write the gate result as the first line of the plan: `Size: one PR` or `Size: larger than one PR`.

Work is larger than one pull request when one or more of these is true:

- it creates a new repo, service or deployable
- it changes more than one layer or repo (for example application code and infrastructure)
- it contains a decision that is hard to reverse
- it needs more than approximately one day or 400 changed lines

If you are not sure, it is larger.

**Size: one PR** — plan, failing test, fix, review. No ADR, no spec, no tickets.

**Size: larger than one PR** — run the full pipeline. The plan is the seven steps below, and the first reply ends with the first grilling question. No code is written before step 4 is complete:

1. **Grill** — `/vision`. Ask the user questions, one at a time, each with a recommended answer, until the outcome and the non-goals are explicit.
2. **ADRs** — `/blueprint`. Each hard-to-reverse decision becomes `docs/adr/NNNN-<slug>.md`.
3. **Spec** — `/blueprint`. One GitHub issue labelled `spec`, in the same repo: outcome, definition of done, non-goals, design.
4. **Tickets** — `/refine`. One GitHub issue per vertical slice, labelled `grill`, `prototype`, `test` or `execute`. Ticket 1 is a deployed walking skeleton.
5. **Build** — `/implement` with the `tdd` skill, one ticket at a time.
6. **Review** — `/verify`, with the `ponytail-review` skill as the senior-developer review. Close each issue with the evidence in a comment.
7. **Docs** — update the project docs, with an `archify` diagram for each changed component or flow.

## Models

Any runtime may implement tickets. The preferred model for implementation is `gpt-6.3-astra` (Codex).
