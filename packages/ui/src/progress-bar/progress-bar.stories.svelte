<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { Button } from '../button';
	import * as ProgressBar from './';
	import { Root as ProgressBarRoot } from './';

	const { Story } = defineMeta({
		title: 'UI/Progress Bar',
		component: ProgressBarRoot,
		tags: ['autodocs'],
		args: { value: 0.35, class: 'w-full max-w-lg', 'aria-label': 'Example progress' },
		argTypes: {
			value: { control: 'number' },
			maxValue: { control: 'number' }
		}
	});
</script>

<script lang="ts">
	let animatedValue = $state(0);
</script>

{#snippet progressTemplate(args: ProgressBar.ProgressBarProps)}
	<ProgressBar.Root {...args}>
		<ProgressBar.Progress />
	</ProgressBar.Root>
{/snippet}

<Story name="Default">
	{#snippet template(args)}{@render progressTemplate(args)}{/snippet}
</Story>
<Story name="Empty" args={{ value: 0 }}>
	{#snippet template(args)}{@render progressTemplate(args)}{/snippet}
</Story>
<Story name="Complete" args={{ value: 1 }}>
	{#snippet template(args)}{@render progressTemplate(args)}{/snippet}
</Story>
<Story name="Custom maximum" args={{ value: 65, maxValue: 100 }}>
	{#snippet template(args)}{@render progressTemplate(args)}{/snippet}
</Story>
<Story name="Right to left" args={{ dir: 'rtl' }}>
	{#snippet template(args)}{@render progressTemplate(args)}{/snippet}
</Story>
<Story name="Custom styling">
	{#snippet template(args)}
		<ProgressBar.Root {...args} class="bg-secondary h-3 w-full max-w-lg">
			<ProgressBar.Progress class="bg-foreground" />
		</ProgressBar.Root>
	{/snippet}
</Story>
<Story name="Animated updates" asChild>
	<div class="w-full max-w-lg space-y-4">
		<div class="flex gap-2">
			<Button onclick={() => (animatedValue = 0)}>Reset</Button>
			<Button onclick={() => (animatedValue = 0.5)}>Halfway</Button>
			<Button onclick={() => (animatedValue = 1)}>Complete</Button>
		</div>
		<ProgressBar.Root value={animatedValue} aria-label="Animated progress">
			<ProgressBar.Progress />
		</ProgressBar.Root>
	</div>
</Story>
