# Logic Prototype

A single, self-contained HTML file — a **shareable demo** — that lets anyone drive a state model by clicking buttons. Use this when the question is about **business logic, state transitions, or data shape** — the kind of thing that looks reasonable on paper but only feels wrong once you push it through real cases.

Because it is one file with nothing to install, a designer, PM, or domain expert can open it and feel the model directly. The demo speaks their domain language, not the code's.

## When this is the right shape

- "I'm not sure if this state machine handles the edge case where X then Y."
- "Does this data model actually let me represent the case where..."
- "I want to feel out what the API should look like before writing it."
- Anything where someone wants to **press buttons and watch state change**.

If the question is "what should this look like" — wrong branch. Use [UI.md](UI.md).

## Process

### 1. State the question

Before writing code, state which model and question the prototype is testing. Put it visibly at the top of the demo, not only in a comment. A logic prototype that answers the wrong question is waste; make the target checkable whether the user watches now or returns later.

### 2. Isolate portable logic

Put the logic that answers the question in a single `<script>` block as a small, pure module. The page and its code are throwaway, but the interface and state model it reveals can guide the production implementation.

Choose the shape that fits the question:

- **A pure reducer** — `(state, action) => state`, when actions are discrete events and state is one value.
- **A state machine** — explicit states and transitions, when legal actions depend on the current state.
- **A small set of pure functions** over plain data, when there is no implicit current state.
- **A class or module with a small method surface**, when the logic genuinely owns ongoing internal state.

Keep it pure: no DOM, `document`, or button handlers inside the logic. The page calls it; nothing flows the other way. Pick the shape that fits the question, not the one easiest to wire to a page.

### 3. Build the shareable HTML file

Use one file with inline HTML, CSS, and JavaScript — no framework, bundler, server, external assets, or network dependency. It must open by double-click and survive being sent to someone else.

Write it for a non-developer. Use domain language for every label and explain in plain words what is happening. Lay it out in this order:

1. **Title and one-line explanation** of the question the demo explores.
2. **Current state**, rendered as labelled fields rather than raw JSON and refreshed after every action. Call out what changed when that helps.
3. **Free-play buttons**, one per action and always available.
4. **Guided walkthroughs**, one scenario per tab. Each tab describes the situation and supplies the ordered buttons to press. Starting a walkthrough resets to a known state, and each step performs a real action.

Choose walkthroughs that reveal the model: the happy path, a tricky edge case, and an illegal attempt. Keep the presentation restrained so the state and actions remain the focus.

### 4. Hand it over

Send the file or open it for the user. Let them drive both the walkthroughs and free play. Reactions such as "that should not be possible" expose bugs in the idea — the point of the prototype. Add actions or scenarios when they uncover a new case.

### 5. Capture the answer and prototype

Once the prototype answers its question, capture the answer and preserve the prototype as [SKILL.md](SKILL.md) describes. Carry the learned interface and state model into production code written and tested through the normal workflow; do not copy untested prototype code wholesale. Keep the HTML file on the throwaway branch as a trivially rerunnable primary source. If the pipeline invoked the prototype, record the settled decision and rationale in `.pipeline/REQUIREMENTS.md`.

## Anti-patterns

- **Do not add tests.** A prototype that needs tests is no longer a prototype.
- **Do not wire it to the real database.** Use in-memory state unless persistence is the question.
- **Do not generalise.** The prototype answers one question.
- **Do not blur the logic and page.** DOM references inside the pure module make it non-portable.
- **Do not add a framework, bundler, or server.** Those defeat shareability.
- **Do not ship prototype code.** Preserve the learned design, then implement it under production standards and tests.
