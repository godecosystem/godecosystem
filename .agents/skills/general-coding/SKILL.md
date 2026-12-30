---
name: general-coding
description: Use when planning, creating, modifying, or reviewing TypeScript code in this repository, especially type safety, SvelteKit routes, validation, and data flow.
---

# Coding Guide

Type safety is a priority in this repository. Prefer the simplest implementation that preserves valid states, explicit failures, and reliable application boundaries.

## Procedure

1. Read the relevant code and existing types before changing behavior. Reuse established helpers and domain models.
2. Define valid inputs, outputs, relationships, and failure cases before implementing logic.
3. Preserve static type safety internally and validate untrusted values at runtime boundaries.
4. Implement complete, focused changes without unrelated refactoring or speculative infrastructure.
5. Update directly related documentation and run the smallest existing checks and tests covering the change.

## TypeScript and SvelteKit

- Preserve strict checking. Avoid `any`, non-null assertions, and casts that hide incompatible types; use narrowing, guards, and validated conversions.
- Use `unknown` for untrusted values and validate them before use. Static types do not validate imported files, persisted data, or command responses.
- Derive types from authoritative definitions rather than maintaining duplicate unions. Use discriminated unions for mutually exclusive states and `satisfies` to validate configuration while preserving inference.
- Use SvelteKit's generated route types and path-resolution helpers for typed route metadata and parameterized links. Do not treat route IDs as browser URLs.
- Do not add arbitrary strings or manually invented route IDs to widen generated route types. Create filesystem routes before adding metadata for them.
- Type optional values explicitly and handle absence without success-shaped fallbacks.
- Keep asynchronous data loading, mutations, and error states explicit. Validate data at external boundaries such as forms, APIs, and storage.

## Verification

- Test valid cases, invalid inputs, absence, and important state transitions affected by the change.
- For TypeScript/Svelte changes, run the relevant package's existing type check and targeted tests or lint checks.
- Do not weaken checks to make a change pass. Report environment blockers and distinguish unverified behavior from verified results.
- Follow the [Svelte and SvelteKit guide](../svelte-sveltekit/SKILL.md) and [UI component guide](../ui-components/SKILL.md) when applicable.
- Follow the [Markdown formatting guide](../markdown-formatting/SKILL.md) for documentation.
