# Steps

Display an ordered sequence of customizable steps.

## Files

- `steps.svelte`: ordered list and starting number
- `steps-step.svelte`: styled list item wrapper
- `steps-header.svelte`: title row wrapper
- `steps-number.svelte`: numbered marker
- `steps-title.svelte`: title text
- `steps-body.svelte`: step content container
- `index.ts`: public components and aliases
- `steps.stories.svelte`: composition and starting-number examples
- `test/`: composition and list behavior tests

## Usage

```svelte
<script lang="ts">
	import { Step, StepBody, StepHeader, StepNumber, Steps, StepTitle } from '@repo/ui/steps';
</script>

<Steps>
	<Step>
		<StepHeader>
			<StepNumber />
			<StepTitle id="install">Install</StepTitle>
		</StepHeader>
		<StepBody>
			<p>Install the dependencies.</p>
		</StepBody>
	</Step>
	<Step>
		<StepHeader>
			<StepNumber />
			<StepTitle>Run</StepTitle>
		</StepHeader>
		<StepBody>
			<p>Start the application.</p>
		</StepBody>
	</Step>
</Steps>
```

## API

- `Steps` (`Root`): an ordered list accepting standard ordered-list attributes, `class`, and a `children` snippet. Use its native `start` attribute to set the first step number; it defaults to 1.
- `Step` (`Item`): a styled list item accepting standard list-item attributes, a `class`, and a `children` snippet. Compose its title and body as desired.
- `StepHeader` (`Header`): a `div` accepting standard attributes and `class`; use it to compose `StepNumber` and `StepTitle` in a row.
- `StepNumber` (`Number`): a decorative number marker accepting standard span attributes and `class`. It uses the parent list item's native ordered-list number and is hidden from assistive technology.
- `StepTitle` (`Title`): a `div` accepting standard attributes and `class`; `id` applies to the title container. Use it inside `StepHeader`.
- `StepBody` (`Body`): a `div` accepting standard attributes and `class`.

The list uses native ordered-list numbering, so inserting, removing, or reordering items updates their numbers. `StepHeader`, `StepNumber`, `StepTitle`, and `StepBody` are optional building blocks; compose the content and semantics appropriate to your interface.

## Stories

See **UI/Steps** for default, custom starting number, and manually composed examples.
