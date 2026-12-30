<script module lang="ts">
	import Icon from '@lucide/svelte/icons/test-tube-diagonal';
	import { defineMeta } from '@storybook/svelte-vite';

	import { Button, type ButtonSize, type ButtonVariant, buttonVariants } from './';

	// Dynamically extract variant and size keys from buttonVariants
	const variantOptions = Object.keys(buttonVariants.variants.variant) as ButtonVariant[];
	const sizeOptions = Object.keys(buttonVariants.variants.size) as ButtonSize[];

	// defineMeta returns the Story component you'll use below
	const { Story } = defineMeta({
		title: 'UI/Button',
		component: Button,
		tags: ['autodocs'],
		argTypes: {
			variant: { control: 'select', options: variantOptions },
			size: { control: 'select', options: sizeOptions }
		}
	});
</script>

<Story name="Default" args={{ variant: 'default', size: 'default' }}>Button</Story>

<Story name="All Variants">
	{#snippet template()}
		<div
			class="grid grid-cols-[repeat(var(--cols),auto)] items-center justify-start gap-x-4 gap-y-3 text-sm"
			style:--cols={sizeOptions.length + 2}
		>
			<span></span>
			{#each sizeOptions as size (size)}
				<span class="text-muted-foreground text-xs">{size}</span>
			{/each}
			<span class="text-muted-foreground text-xs">disabled</span>
			{#each variantOptions as variant (variant)}
				<span class="text-muted-foreground">{variant}</span>
				{#each sizeOptions as size (size)}
					{#if size?.startsWith('icon')}
						<Button {variant} {size} aria-label="{variant} {size}"><Icon /></Button>
					{:else}
						<Button {variant} {size}>Button</Button>
					{/if}
				{/each}
				<Button {variant} disabled>Button</Button>
			{/each}
		</div>
	{/snippet}
</Story>
