<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { Badge, type BadgeSize, type BadgeVariant, badgeVariants } from './';

	const variantOptions = Object.keys(
		badgeVariants.variants.variant
	) as NonNullable<BadgeVariant>[];
	const sizeOptions = Object.keys(badgeVariants.variants.size) as NonNullable<BadgeSize>[];

	const { Story } = defineMeta({
		title: 'UI/Badge',
		component: Badge,
		tags: ['autodocs'],
		argTypes: {
			variant: { control: 'select', options: variantOptions },
			size: { control: 'select', options: sizeOptions }
		}
	});
</script>

<Story name="Default" args={{ variant: 'default' }}>Badge</Story>

<Story name="All Sizes">
	{#snippet template()}
		<div class="flex items-center gap-3">
			{#each sizeOptions as size (size)}
				<Badge {size}>{size}</Badge>
			{/each}
		</div>
	{/snippet}
</Story>

<Story name="All Variants">
	{#snippet template()}
		<div class="grid grid-cols-[auto_auto] items-center justify-start gap-x-4 gap-y-3 text-sm">
			<span></span>
			<span class="text-muted-foreground text-xs">Badge</span>
			{#each variantOptions as variant (variant)}
				<span class="text-muted-foreground">{variant}</span>
				<Badge {variant}>Badge</Badge>
			{/each}
		</div>
	{/snippet}
</Story>
