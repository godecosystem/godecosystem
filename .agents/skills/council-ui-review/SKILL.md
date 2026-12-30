---
name: council-ui-review
description: Use when the user asks for a council or multi-model review of a UI, page, or route using screenshots. Captures light and dark screenshots at mobile, tablet, and desktop sizes, has council members grade grouped findings with fix ideas, and renders annotated screenshots.
---

# Council UI Review

Follow the [council review skill](../council-review/SKILL.md) for members, model overrides, the 0-10 scoring scale (10 is best), peer review, and synthesis. This skill adds screenshots and annotation. Also apply the [UI component skill](../ui-components/SKILL.md) when judging component reuse.

## 1. Capture (light and dark, mobile, tablet, and desktop)

1. Start the app if needed with `bun run dev` from the repository root or `apps/website`. Use the URL printed by the server.
2. Capture each requested route in light and dark modes at mobile (390x844), tablet portrait (768x1024), tablet landscape (1024x768), and desktop (1280x800) sizes using browser or Playwright tools. The app uses `mode-watcher` for theme management; verify the rendered viewport dimensions and theme for each capture. If either cannot be verified, report the limitation instead of scoring that capture as the requested size or theme.
3. Save clean screenshots to the session `files/ui-review` folder. For reviewer helpers, create numbered element overlays and an element list with IDs, tags, text, and bounding boxes for each viewport. Keep these separate from the clean screenshots and record which IDs belong to each viewport.
4. If using Playwright, install its Chromium browser only if it is missing: `bunx playwright install chromium`.

No capture helper is bundled with this starter; use available browser tooling rather than assuming a project script exists.
Capture the initial viewport before scrolling, and capture the full page after scrolling through it to trigger lazy loading and reveal animations. Do not mask content that is hidden unexpectedly on initial load.

## 2. Review

- Members run as `general-purpose` subagents so they can `view` the images. Give them absolute paths to the clean and `work/` ids images and element JSONs for both themes at every viewport. Mobile and tablet reviews cover navigation access, touch targets, spacing, text size, and overflow. Measure interactive hit areas rather than icon dimensions; treat 44px as a recommended target, not an automatic conformance requirement.
- Ask for JSON findings: `{n, title, score (0-10), reasoning, fix, viewport: "mobile"|"tablet-portrait"|"tablet-landscape"|"desktop", elements: [ids], themes?: ["light"|"dark"]}` with separate findings per viewport, plus overall scores per theme and viewport.
- Group findings: when one issue affects several elements (every card, every nav link), list all their IDs in that one finding. Every score below 10 needs a concrete fix idea (prefer shared `@repo/ui` components and Tailwind).
- Verify contested claims in the DOM (for example with a short Playwright script) before accepting them; screenshots cannot prove missing aria attributes or hidden state.

## 3. Annotate

Save the merged findings alongside the screenshots. Using the same viewport and theme, outline and number the elements for each finding with browser tooling, then save annotated screenshots separately. Draw a finding only in its `viewport` and, if `themes` is set, only in those themes.

## 4. Report

Lead with a score table (one row per model, columns for light and dark scores at mobile, tablet portrait, tablet landscape, and desktop), then the annotated images and a findings table (number, per-model scores, merged score, reasoning, fix). Merged scores are the mean of the models that raised the finding, rounded down. On private repositories GitHub-hosted attachment links will not render for the user, so give local file paths instead of embedding uploaded URLs. Stop any dev server you started when finished.
