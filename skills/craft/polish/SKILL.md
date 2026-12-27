---
name: polish
description: Use when building or improving something other people will look at or interact with, such as a page, UI, chart, slide deck, diagram, game or laid-out document, from the start and again when about to call it finished. Applies even if the user does not mention quality. Triggers on "build me a landing page", "polish this", "make it look great", "it looks generic", "it feels rough". Not for throwaway prototypes, quick charts for a private check, plain Markdown, one-line fixes, or code with no visible output.
---

# Polish

Get a rough version working fast. Then spend most of the effort looking at it and improving it. When you think it is done, that is your **first draft**.

## 1. Rough version, end to end

Build all of it thinly before refining any part. Every section, screen or slide exists, with content realistic enough to judge the layout.

If it already works end to end, start at step 2.

## 2. Look, fix what looks worst, repeat

Render it and judge the output, not the source.

- **See it whole, then zoom in.** The full view shows balance and hierarchy. Close up shows clipped text, uneven gaps, weak contrast and blur.
- **See it where it will be used.** Narrow and wide, light and dark, long text, empty and full: whichever apply.
- **If it is interactive, play with it as the user would.** Click, type, scroll, go back, enter something wrong. Read the error log too.

Fix what looks worst, render again, look again. Bland or generic counts as a defect. Showing what is already there more clearly is polish, and so are missing empty, error and feedback states. A new action for the user is a feature: suggest it, do not add it.

Move on when using the whole thing from start to finish shows nothing you would be embarrassed to hand over.

**If you cannot render it, say so now.** Check what you can another way, such as measured sizes, computed contrast or exported text, and report the look as not checked.

## 3. Fresh critique

You now see what you intended, not what is there. Dispatch a subagent that has not seen the work, and give it:

- the running thing, and the way you render and drive it, or screenshots if it cannot
- who it is for, what it must do, and any fixed constraints
- the job: *as a picky expert in this kind of work, open it, zoom in, use it as the user would, and change nothing in it. Name the ten weakest parts at most, worst first: where each one is, and why it hurts.*

Leave out your reasoning, doubts and earlier fixes. They steer it to agree with you.

If no subagent is available, render it again and go through it as that expert. List the weakest parts before you fix any, and report that the critique was your own.

## 4. Another full pass

Check each point against the render. Fix the real ones and drop the wrong ones. Then repeat step 2 over the whole thing, including what the critic did not mention: a fix in one place can break another.

One critique is enough, unless this pass replaced the layout or the visual style.

## 5. Tell the user what is still weak

End the report with two short, specific lists:

- **Still weak:** the place, the problem, and why you stopped. Include a rejected critique point only if the user might disagree with you.
- **Not checked:** what you could not see or run, such as a real phone, a screen reader or live data.

This skill judges how the thing looks and feels. Whether it works correctly is a separate check: see the **verify** skill.
