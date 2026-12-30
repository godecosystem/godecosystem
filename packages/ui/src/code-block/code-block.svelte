<script lang="ts" module>
	import { tv, type VariantProps } from 'tailwind-variants';

	const base = [
		'group/code-block relative',
		'min-w-0 overflow-hidden rounded-sm border transition-[box-shadow,border-color] outline-none',
		'has-[pre:focus-visible]:border-ring has-[pre:focus-visible]:ring-ring/50 has-[pre:focus-visible]:ring-2'
	];

	export const codeBlockVariants = tv({
		base,
		variants: {
			variant: {
				default: 'bg-card text-card-foreground',
				success: 'border-success text-success bg-success/25',
				warning: 'border-warning text-warning bg-warning/25',
				destructive: 'border-destructive text-destructive bg-destructive/25'
			}
		},
		defaultVariants: {
			variant: 'default'
		}
	});

	export type CodeBlockVariant = VariantProps<typeof codeBlockVariants>['variant'];
	// export type CodeBlockSize = "default" | "sm";
</script>

<script lang="ts">
	import { cn } from '..';
	import type { CodeBlockFigureProps } from './types';

	let {
		ref = $bindable(null),
		class: className,
		variant = 'default',
		children,
		...restProps
	}: CodeBlockFigureProps & {
		variant?: CodeBlockVariant;
	} = $props();
</script>

<figure
	bind:this={ref}
	{...restProps}
	data-slot="code-block"
	data-variant={variant}
	class={cn(codeBlockVariants({ variant }), className)}
>
	{@render children?.()}
</figure>
