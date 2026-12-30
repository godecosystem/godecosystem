<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { type ButtonSize, type ButtonVariant, buttonVariants } from '../button';
	import { Toggle } from './';

	const variants = Object.keys(buttonVariants.variants.variant) as NonNullable<ButtonVariant>[];
	const sizes = Object.keys(buttonVariants.variants.size) as NonNullable<ButtonSize>[];
	const { Story } = defineMeta({
		title: 'UI/Toggle',
		component: Toggle,
		tags: ['autodocs'],
		argTypes: {
			variant: { control: 'select', options: variants },
			size: { control: 'select', options: sizes },
			pressed: { control: 'boolean' }
		}
	});
</script>

<script lang="ts"></script>

<Story name="Default" args={{ 'aria-label': 'Bold' }}>B</Story>
<Story name="Pressed" args={{ pressed: true, 'aria-label': 'Bold' }}>B</Story>
<Story name="Disabled" args={{ disabled: true, 'aria-label': 'Bold' }}>B</Story>

<Story name="Variants and sizes">
	{#snippet template()}
		<div class="flex flex-col items-start gap-3">
			{#each variants as variant (variant)}
				<Toggle {variant} size="default" pressed>{variant}</Toggle>
			{/each}
			<div class="flex items-center gap-2">
				{#each sizes as size (size)}
					<Toggle {size} aria-label={size}>B</Toggle>
				{/each}
			</div>
		</div>
	{/snippet}
</Story>
