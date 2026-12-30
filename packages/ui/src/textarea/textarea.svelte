<script module lang="ts">
	import { tv, type VariantProps } from 'tailwind-variants';

	export const textareaVariants = tv({
		base: 'bg-background placeholder:text-muted-foreground field-sizing-content max-h-64 w-full scrollbar-thin rounded-md border px-3 py-1.75 text-sm shadow transition-[color,box-shadow]',
		variants: {
			variant: {
				default: 'min-h-9 resize-none',
				large: 'min-h-36'
			}
		},
		defaultVariants: { variant: 'default' }
	});

	export type TextareaVariant = VariantProps<typeof textareaVariants>['variant'];
</script>

<script lang="ts">
	import { type WithElementRef, type WithoutChildren } from 'bits-ui';
	import type { HTMLTextareaAttributes } from 'svelte/elements';

	import { cn } from '..';

	type Props = WithoutChildren<WithElementRef<HTMLTextareaAttributes>> & {
		variant?: TextareaVariant;
	};

	let {
		ref = $bindable(null),
		value = $bindable(),
		class: className,
		variant = 'default',
		'data-slot': dataSlot = 'textarea',
		...restProps
	}: Props = $props();
</script>

<textarea
	bind:this={ref}
	data-slot={dataSlot}
	class={cn(textareaVariants({ variant }), className)}
	bind:value
	{...restProps}></textarea>
