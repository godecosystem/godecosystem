<script lang="ts" module>
	import { tv, type VariantProps } from 'tailwind-variants';

	export const badgeVariants = tv({
		base: 'group/badge inline-flex w-fit shrink-0 items-center justify-center overflow-hidden rounded-4xl font-medium whitespace-nowrap transition-all transition-colors has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&>svg]:pointer-events-none',
		variants: {
			variant: {
				default: 'bg-primary text-primary-foreground [a]:hover:bg-primary/90 shadow-xs',
				secondary:
					'bg-secondary text-secondary-foreground [a]:hover:bg-secondary/90 shadow-xs',
				success:
					'border-success bg-success/10 text-success-foreground [a]:hover:bg-success/20 border shadow-xs',
				warning:
					'border-warning bg-warning/10 text-warning-foreground [a]:hover:bg-warning/20 border shadow-xs',
				destructive:
					'border-destructive bg-destructive/10 [a]:hover:bg-destructive/20 text-destructive-foreground border shadow-xs',
				outline: 'bg-card text-foreground [a]:hover:bg-background border shadow-xs',
				ghost: '[a]:hover:bg-muted [a]:hover:text-muted-foreground',
				link: 'text-primary underline-offset-4 [a]:hover:underline',
				foreground: 'bg-foreground [a]:hover:bg-foreground/90 text-background shadow-xs',
				muted: 'bg-muted text-muted-foreground [a]:hover:bg-muted/90 shadow-xs',
				flat: ''
			},
			size: {
				default: 'h-6 gap-1 px-3 text-xs [&>svg]:size-3',
				lg: 'h-7 gap-2 px-3 text-sm [&>svg]:size-4'
			}
		},
		defaultVariants: {
			variant: 'default',
			size: 'default'
		}
	});

	export type BadgeVariant = VariantProps<typeof badgeVariants>['variant'];
	export type BadgeSize = VariantProps<typeof badgeVariants>['size'];
</script>

<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		href,
		class: className,
		variant = 'default',
		size = 'default',
		children,
		...restProps
	}: WithElementRef<HTMLAnchorAttributes> & {
		variant?: BadgeVariant;
		size?: BadgeSize;
	} = $props();
</script>

<svelte:element
	this={href ? 'a' : 'span'}
	bind:this={ref}
	data-slot="badge"
	{href}
	class={cn(badgeVariants({ variant, size }), className)}
	{...restProps}
>
	{@render children?.()}
</svelte:element>
