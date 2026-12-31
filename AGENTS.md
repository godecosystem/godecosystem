# Agent Guide

This repository is a Bun-managed Turborepo for SvelteKit web development. Keep changes focused on the requested behavior and follow the relevant repository guidance below.

## Repository structure

- `apps/website` contains the SvelteKit application.
- `apps/godot` contains the Godot project that exports the website's live addon demos.
- `packages/ui` contains reusable Svelte components and Storybook stories.
- `packages/utils` contains shared utility functions.
- `packages/fonts` provides bundled font faces.
- `packages/eslint-config` and `packages/typescript-config` contain shared tooling configuration.

## Coding and documentation

- For TypeScript changes, prioritize type safety, validate untrusted data at runtime boundaries, and avoid casts or `any` that conceal incorrect types. Follow the [general coding guide](./.agents/skills/general-coding/SKILL.md).
- For Svelte components and SvelteKit routes or layouts, follow the [Svelte and SvelteKit guide](./.agents/skills/svelte-sveltekit/SKILL.md).
- For shared UI components and application-screen composition, follow the [UI component guide](./.agents/skills/ui-components/SKILL.md).
- For Markdown and documentation changes, follow the [Markdown formatting guide](./.agents/skills/markdown-formatting/SKILL.md).
- When explicitly asked for a council, second opinion, or multi-model review, follow the [council review guide](./.agents/skills/council-review/SKILL.md). For screenshot-based UI reviews, also follow the [council UI review guide](./.agents/skills/council-ui-review/SKILL.md).

## Verification

Finish a coherent implementation before running checks. Choose the smallest existing checks and tests that meaningfully cover the change. If a check fails, diagnose it and make a relevant fix before rerunning it; do not repeatedly run unchanged checks.

Do not weaken checks to make a change pass. Report environment blockers and distinguish verified behavior from behavior that was not checked.
