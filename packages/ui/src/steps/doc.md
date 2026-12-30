---
title: 'Steps'
description: 'Display an ordered sequence of customizable steps.'
---

## Usage

```svelte
<script lang="ts">
	import * as Steps from '@repo/ui/steps';
</script>

<Steps.Root>
	<Steps.Item>
		<Steps.Header>
			<Steps.Number />
			<Steps.Title id="install">Install</Steps.Title>
		</Steps.Header>
		<Steps.Body>
			<p>Install the dependencies.</p>
		</Steps.Body>
	</Steps.Item>
	<Steps.Item>
		<Steps.Header>
			<Steps.Number />
			<Steps.Title>Run</Steps.Title>
		</Steps.Header>
		<Steps.Body>
			<p>Start the application.</p>
		</Steps.Body>
	</Steps.Item>
</Steps.Root>
```

## Props

### Steps

| Property   | Type         | Description                                             | Default |
| ---------- | ------------ | ------------------------------------------------------- | ------- |
| `start`    | `number`     | First step number, using native ordered-list numbering. | `1`     |
| `children` | `Snippet`    | Step items.                                             | —       |
| `class`    | `ClassValue` | Additional list classes.                                | —       |

## API

| Part                    | Description                                                                       |
| ----------------------- | --------------------------------------------------------------------------------- |
| `Steps` (`Root`)        | Ordered list; native `start` sets the first number and defaults to `1`.           |
| `Step` (`Item`)         | Styled list item.                                                                 |
| `StepHeader` (`Header`) | Row for a number and title.                                                       |
| `StepNumber` (`Number`) | Decorative marker using the list item's number; hidden from assistive technology. |
| `StepTitle` (`Title`)   | Title container; accepts an `id`.                                                 |
| `StepBody` (`Body`)     | Container for step content.                                                       |

Parts accept their native attributes and `class`.

The list uses native ordered-list numbering, so inserting, removing, or reordering items updates their numbers. `StepHeader`, `StepNumber`, `StepTitle`, and `StepBody` are optional building blocks; compose the content and semantics appropriate to your interface.

## Stories

See **UI/Steps** for default, custom starting number, and manually composed examples.
