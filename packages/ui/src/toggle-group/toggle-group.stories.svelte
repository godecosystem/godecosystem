<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import * as ToggleGroup from './index';
	import { Root as ToggleGroupRoot } from './index';

	const { Story } = defineMeta({
		title: 'UI/Toggle group',
		component: ToggleGroupRoot,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	import type { ButtonSize, ButtonVariant } from '../button';

	const variants = [
		'default',
		'secondary',
		'destructive',
		'outline',
		'outline-background',
		'outline-destructive',
		'ghost',
		'link',
		'foreground',
		'muted',
		'flat'
	] as const satisfies readonly ButtonVariant[];
	const sizes = [
		'default',
		'sm',
		'lg',
		'icon',
		'icon-sm',
		'icon-lg',
		'icon-xs'
	] as const satisfies readonly ButtonSize[];
</script>

<Story name="Single" args={{ type: 'single', value: 'left', 'aria-label': 'Alignment' }}>
	<ToggleGroup.Item value="left">Left</ToggleGroup.Item>
	<ToggleGroup.Item value="center">Center</ToggleGroup.Item>
	<ToggleGroup.Item value="right">Right</ToggleGroup.Item>
</Story>

<Story name="Multiple" args={{ type: 'multiple', value: ['bold'], 'aria-label': 'Emphasis' }}>
	<ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
	<ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
</Story>

<Story name="Mixed selection" args={{ type: 'multiple', 'aria-label': 'Mixed emphasis' }}>
	<ToggleGroup.Item value="bold" aria-pressed="mixed">Bold (mixed)</ToggleGroup.Item>
	<ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
</Story>

<Story name="Disabled" args={{ type: 'multiple', disabled: true, 'aria-label': 'Unavailable' }}>
	<ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
	<ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
</Story>

<Story
	name="Vertical"
	args={{ type: 'single', orientation: 'vertical', 'aria-label': 'Alignment' }}
>
	<ToggleGroup.Item value="left">Left</ToggleGroup.Item>
	<ToggleGroup.Item value="right">Right</ToggleGroup.Item>
</Story>

<Story name="Variants and sizes" args={{ type: 'multiple', 'aria-label': 'Variants and sizes' }}>
	<div class="flex flex-col gap-3">
		{#each variants as variant (variant)}
			<ToggleGroup.Root type="multiple" {variant} value={['first']} aria-label={variant}>
				<ToggleGroup.Item value="first">{variant}</ToggleGroup.Item>
				<ToggleGroup.Item value="second">Other</ToggleGroup.Item>
			</ToggleGroup.Root>
		{/each}
		{#each sizes as size (size)}
			<ToggleGroup.Root type="multiple" {size} aria-label={size}>
				<ToggleGroup.Item value="first">A</ToggleGroup.Item>
				<ToggleGroup.Item value="second">B</ToggleGroup.Item>
			</ToggleGroup.Root>
		{/each}
	</div>
</Story>
