---
name: Screenshot tool timing on animated loaders
description: Why the Screenshot tool's appPreview captures can consistently land mid-animation on pages with a timed intro/loader sequence.
---

The `appPreview` Screenshot tool navigates to the page fresh and captures shortly after load, with fairly consistent timing across calls. On pages with a multi-phase timed intro (e.g. a ~1s progress-fill phase followed by a text-reveal and wipe), repeated screenshots can land in the same early phase every time, making it look like the animation is "stuck" when it isn't.

**Why:** Each Screenshot call is a new page load, not a continuation of a previous session, so animation state doesn't advance between calls the way it would for a user who kept a tab open.

**How to apply:** If a static screenshot of a timed animation looks frozen at the same progress point across multiple calls, first check browser console logs for actual errors before assuming a logic bug — verify the sequencing code directly (timers/phases) instead of relying solely on repeated screenshots.
