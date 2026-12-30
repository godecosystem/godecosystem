---
title: Example
description: Compose a preview with optional controls and source for demonstrations and documentation.
---

## Usage

The parts provide layout only. They do not load source, highlight code, or manage controls.

<FileReader file="./examples/example.svelte" title="example.svelte" />

## Props

### Root

| Property   | Type             | Description                             | Default |
| ---------- | ---------------- | --------------------------------------- | ------- |
| `children` | `Snippet`        | Example content.                        | —       |
| `ref`      | `HTMLDivElement` | Bindable reference to the root element. | `null`  |
| `class`    | `ClassValue`     | Additional root classes.                | —       |

## Parts

| Part               | Purpose                      |
| ------------------ | ---------------------------- |
| `Example.Root`     | Groups the example.          |
| `Example.Preview`  | Displays the preview.        |
| `Example.Controls` | Holds caller-owned controls. |
| `Example.Source`   | Holds source content.        |

Compose a collapsible and code block inside the source when readers should be able to reveal it. Parts accept native attributes and child content.

Give interactive controls accessible names. Use `role="region"` and an accessible name on the root when the example needs a named landmark.
