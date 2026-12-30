---
name: ui-components
description: Use when creating, modifying, or reviewing shared UI components or composing application screens with packages/ui.
---

# UI Component Guide

Follow the component-reuse rules for application screens as well as shared UI work. The library structure, documentation, and Storybook requirements below apply to components in `packages/ui`.

## Reusing Components in Application Screens

- Check `packages/ui/package.json` exports and the relevant component README before adding UI markup. Prefer applicable shared components over hand-styled native equivalents, including `Button`, `Input`, `Label`, `Select`, and `Sidebar`.
- Use native semantic elements for document structure or when no shared component fits. Do not force navigation/menu components onto unrelated content; explain a necessary deviation when an existing component appears applicable.
- Associate shared labels with input or select-trigger IDs. Use `$props.id()` to keep IDs unique across component instances.
- Compose the documented provider and child parts. Independent sidebars must use independent providers; disable collapse and shortcuts for a permanently visible options panel rather than coupling it to app navigation state.
- Preserve accessible names, disabled states, keyboard behavior, and responsive layout when replacing native controls. Test app behavior rather than duplicating the shared component's unit tests.
- Use Tailwind container-query variants (`@sm:`, `@3xl:`, etc.) for layouts that depend on a component's available space rather than the viewport. Choose breakpoints for the actual container size and use named containers when nested containers would otherwise target the wrong ancestor.

## Structure and Exports

- Design components as modular, composable units. Keep related parts together in a component directory.
- Keep reusable components domain-agnostic: avoid coupling them to app-specific routes, stores, persistence APIs, or business workflows. Pass required data and callbacks through typed props, slots, or events, and keep domain-specific composition in the consuming feature.
- Every component directory must contain an `index.ts` barrel exporting its public API.
- Every component must have a Vitest TypeScript unit test file in its own `test/` directory covering its behavior and public API. Keep test fixtures in the same directory.
- Add or update the component subpath in `packages/ui/package.json` when its public entry point changes.

## Styling

- Prioritize Tailwind CSS utilities for component styling.
- Import the shared `cn` helper from the UI package root and use it to merge component styles with consumer-provided classes. Components within `packages/ui/src` can follow the existing relative-import pattern, such as `import { cn } from '..'`.

## Documentation

- Every component must have a `README.md` in its directory. Follow the [component README writing guide](../../../packages/ui/README.md#writing-component-readmes) for its description, files, usage, and other relevant details.
- Every component must have Storybook stories in its directory showcasing all of its options, including relevant variants, sizes, states, and composition. Update the stories when the public options change.
- List each finished component in the [Components section](../../../packages/ui/README.md#components), linking to its README. Keep the list and documentation up to date when components change or are removed.
- Follow the [Markdown formatting skill](../markdown-formatting/SKILL.md) when writing documentation.

## Verification

Check that each component has its README, barrel, colocated unit tests, and stories covering all options; its package subpath resolves; and its listing and examples reflect the public API. Run the relevant existing checks and tests for the changes.
