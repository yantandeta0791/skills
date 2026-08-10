---
name: tdd
description: Use when the user wants to build or fix production behavior test-first, mentions TDD or "red-green-refactor", asks for durable tests, or is about to implement production logic. Do not use for throwaway prototypes, generated code, or declarative configuration.
---

# Test-Driven Development

Work in a red → green → refactor loop: establish one missing behavior with a failing test, add only enough code to make it pass, then improve the structure while the suite stays green.

The value of red is evidence. A test first observed passing proves only that the behavior exists; it does not prove the test can detect its absence.

## Scope the loop

Use TDD for new behavior, bug fixes, branching logic, parsers, state transitions, and money, authorization, or security paths. Generated code, declarative configuration, and throwaway prototypes may need a different verification method; state why before skipping the loop.

Do not delete or overwrite user-authored implementation to manufacture a test-first history. If implementation already exists, preserve it. Write a characterization or regression test, prove that the test can detect the relevant break with a safe temporary mutation or against the known-bad revision, then restore the code and continue from evidence.

## Test at an agreed seam

A **seam** is the public interface where behavior can be observed without reaching into internals. Name the seam before writing the test and confirm it with the user when it was not already established by `/refine`.

Use the project's domain vocabulary from `.pipeline/REQUIREMENTS.md` when present, and read relevant ADRs. If the public interface or seam is itself uncertain, apply `codebase-design` first.

See [tests.md](tests.md) for complete examples and [mocking.md](mocking.md) before adding any mock, fake, or test-only helper.

## The loop

### 1. Red — one missing behavior

Write one test through the agreed seam. Its name states the observable capability, and its expected values come from an independent source of truth: a literal, worked example, or specification.

Run the narrowest useful test command and read the output. Confirm that it fails, rather than errors, and that the failure is caused by the missing behavior. A test that passes immediately may cover existing behavior or may be insensitive; investigate before implementation.

### 2. Green — the smallest passing change

Implement only what this test requires. Avoid speculative options, parameters, or adjacent cleanup. Run the focused test, then the relevant suite. Fix production code when the behavior is wrong; change the test only when the expectation or seam was wrong.

### 3. Refactor — behavior preserved

While green, remove duplication, improve names, and extract helpers. Re-run tests after each structural step. A redesigned public interface or moved responsibility is a separate design decision, not incidental cleanup.

### 4. Repeat vertically

Take the next observable slice based on what the previous cycle taught. Avoid writing all tests first and all implementation second; that locks in an imagined structure before feedback arrives.

## Tests worth keeping

- **Name the break.** State which realistic production mistake the test catches.
- **Exercise the real path.** Use real components; substitute only at earned system boundaries.
- **Observe through the interface.** Do not verify via private methods or database side channels.
- **Derive expectations independently.** Recomputing the answer the way production does creates a tautology.
- **Test your contract, not the framework.** Upstream mechanics belong to upstream tests.

Mentally mutate each protected behavior: wrong constant, wrong branch, missing side effect, empty return, or missing boundary validation. If no test would fail, the behavior is not yet protected.

## Bugs

When the root cause is unknown, apply `diagnosing-bugs` first. Its minimized reproduction becomes the red test when a stable seam exists. If no correct automated seam exists, document the verification method instead of forcing a brittle test.

## Exit evidence

- [ ] Every new behavior is covered at an agreed seam, or an alternative verification method is justified
- [ ] Each new test was observed detecting the missing or broken behavior
- [ ] Focused and relevant full-suite commands pass with clean output
- [ ] Tests exercise real behavior; doubles sit only at system boundaries
- [ ] Expected values are independent of the code under test

---
*Adapted from [mattpocock/skills](https://github.com/mattpocock/skills) and [obra/superpowers](https://github.com/obra/superpowers), MIT.*
