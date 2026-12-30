<script lang="ts" module>
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';
	import { tv, type VariantProps } from 'tailwind-variants';

	export const sliderThumbVariants = tv({
		base: 'bg-primary absolute cursor-pointer shadow transition-[box-shadow,width,height,opacity] group-data-[orientation=horizontal]:start-[var(--slider-percentage)] group-data-[orientation=horizontal]:top-1/2 group-data-[orientation=horizontal]:-translate-y-1/2 group-data-[orientation=vertical]:bottom-[var(--slider-percentage)] group-data-[orientation=vertical]:left-1/2 group-data-[orientation=vertical]:-translate-x-1/2',
		variants: {
			variant: {
				default:
					'ring-ring/50 size-3 rounded-full group-data-[active=true]:ring-4 hover:ring-4',
				playback:
					'ring-ring/50 size-2 rounded-full opacity-0 group-hover:size-3 group-hover:opacity-100 group-data-[active=true]:opacity-100 group-data-[active=true]:ring-4 group-focus-visible:group-data-[pointer-focus=false]:opacity-100 hover:ring-4',
				scroll: 'h-2 w-8 rounded opacity-100 group-hover:h-3 group-data-[orientation=vertical]:h-8 group-data-[orientation=vertical]:w-2'
			},
			align: {
				contain:
					'group-data-[orientation=horizontal]:-translate-x-[var(--slider-percentage)] group-data-[orientation=vertical]:translate-y-[var(--slider-percentage)] rtl:group-data-[orientation=horizontal]:translate-x-[var(--slider-percentage)]',
				exact: 'group-data-[orientation=horizontal]:-translate-x-1/2 group-data-[orientation=vertical]:translate-y-1/2 rtl:group-data-[orientation=horizontal]:translate-x-1/2'
			}
		},
		defaultVariants: { variant: 'default', align: 'exact' }
	});

	export type SliderThumbProps = WithElementRef<HTMLAttributes<HTMLSpanElement>> & {
		align?: 'contain' | 'exact';
		variant?: VariantProps<typeof sliderThumbVariants>['variant'];
	};
</script>

<script lang="ts">
	import { cn } from '..';
	let {
		ref = $bindable(null),
		children,
		class: className,
		align = 'exact',
		variant = 'default',
		...restProps
	}: SliderThumbProps = $props();
</script>

<span
	bind:this={ref}
	class={cn(sliderThumbVariants({ variant, align }), className)}
	{...restProps}
	data-slot="slider-thumb"
	data-variant={variant}
	aria-hidden="true"
>
	{@render children?.()}
</span>
