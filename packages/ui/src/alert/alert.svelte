<script module lang="ts">
	import { tv, type VariantProps } from 'tailwind-variants';
	export const alertVariants = tv({
		base: 'group/alert relative grid w-full gap-1 rounded-lg border px-4 py-3 text-left text-sm',
		variants: {
			variant: {
				default: 'bg-card text-card-foreground',
				destructive: 'text-destructive border-destructive bg-destructive/10',
				success: 'text-success border-success bg-success/10',
				warning: 'text-warning border-warning bg-warning/10',
				info: 'text-info border-info bg-info/10',
				important: 'text-important border-important bg-important/10'
			}
		},
		defaultVariants: {
			variant: 'default'
		}
	});
	export type AlertVariant = VariantProps<typeof alertVariants>['variant'];
</script>

<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		variant = 'default',
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> & {
		variant?: AlertVariant;
	} = $props();
</script>

<div
	bind:this={ref}
	data-slot="alert"
	role="alert"
	class={cn(alertVariants({ variant }), className)}
	{...restProps}
>
	{@render children?.()}
</div>
