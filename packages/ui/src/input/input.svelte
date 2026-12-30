<script lang="ts" module>
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLInputAttributes, HTMLInputTypeAttribute } from 'svelte/elements';
	import { tv, type VariantProps } from 'tailwind-variants';

	export const inputVariants = tv({
		base: 'text-foreground w-full min-w-0 font-medium transition-[color,box-shadow,border-color] outline-none [&_svg]:pointer-events-none [&_svg]:shrink-0',
		variants: {
			size: {
				sm: 'h-7 px-2.5 text-xs [&_svg]:size-3.5',
				default: 'h-9 px-3 text-sm [&_svg]:size-4',
				lg: 'h-11 px-3.5 text-base [&_svg]:size-4.5'
			}
		},
		defaultVariants: { size: 'default' }
	});

	export type InputSize = VariantProps<typeof inputVariants>['size'];

	type InputType = Exclude<HTMLInputTypeAttribute, 'file'>;
	export type InputProps = WithElementRef<
		Omit<HTMLInputAttributes, 'type' | 'size'> &
			({ type: 'file'; files?: FileList } | { type?: InputType; files?: undefined }) & {
				size?: InputSize;
			}
	>;
</script>

<script lang="ts">
	import { cn } from '..';

	let {
		ref = $bindable(null),
		value = $bindable(),
		type,
		size = 'default',
		files = $bindable(),
		class: className,
		'data-slot': dataSlot = 'input',
		...restProps
	}: InputProps = $props();
</script>

{#if type === 'file'}
	<input
		bind:this={ref}
		data-slot={dataSlot}
		data-size={size}
		class={cn(inputVariants({ size }), 'border bg-transparent shadow', className)}
		type="file"
		bind:files
		bind:value
		{...restProps}
	/>
{:else}
	<input
		bind:this={ref}
		data-slot={dataSlot}
		data-size={size}
		class={cn(
			inputVariants({ size }),
			'bg-background placeholder:text-muted-foreground rounded-md border',
			className
		)}
		{type}
		bind:value
		{...restProps}
	/>
{/if}

<style>
	input[type='search']::-webkit-search-cancel-button {
		-webkit-appearance: none;
	}

	input[type='search']::-webkit-search-decoration {
		-webkit-appearance: none;
	}
</style>
