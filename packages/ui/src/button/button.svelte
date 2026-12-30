<script lang="ts" module>
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';
	import { tv, type VariantProps } from 'tailwind-variants';

	export const buttonVariants = tv({
		base: 'inline-flex shrink-0 items-center justify-center gap-2 font-medium transition-[box-shadow,translate,color,background-color,border-color,opacity,scale] not-disabled:active:translate-y-px [&_svg]:pointer-events-none [&_svg]:shrink-0',
		variants: {
			variant: {
				default:
					'bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:bg-primary/90 border-primary rounded-md border shadow',
				secondary:
					'bg-secondary text-secondary-foreground hover:bg-secondary/90 focus-visible:bg-secondary/90 border-secondary rounded-md border shadow',
				destructive:
					'bg-destructive hover:bg-destructive/90 text-destructive-foreground focus-visible:bg-destructive/90 focus-visible:ring-destructive/50 focus-visible:outline-destructive-foreground border-destructive rounded-md border shadow',
				outline:
					'bg-card text-foreground hover:bg-muted focus-visible:bg-muted disabled:hover:bg-card/90 aria-disabled:hover:bg-card/90 rounded-md border shadow',
				'outline-background':
					'bg-background hover:bg-card text-foreground disabled:hover:bg-background/90 aria-disabled:hover:bg-background/90 rounded-md border shadow',
				'outline-destructive':
					'bg-background hover:bg-background/90 hover:border-foreground disabled:hover:bg-background/90 aria-disabled:hover:bg-background/90 rounded-md border shadow',
				ghost: 'hover:bg-muted text-muted-foreground hover:text-foreground focus-visible:bg-muted focus-visible:text-foreground rounded-md hover:shadow',
				link: 'text-primary rounded-md underline-offset-4 hover:underline focus-visible:underline',
				foreground:
					'bg-foreground hover:bg-foreground/90 text-background rounded-md shadow',
				muted: 'bg-muted text-muted-foreground hover:bg-muted/90 rounded-md shadow',
				flat: ''
			},
			size: {
				sm: 'h-7 px-2.5 text-xs [&_svg]:size-3.5',
				default: 'h-9 px-3 text-sm [&_svg]:size-4',
				lg: 'h-11 px-3.5 text-base [&_svg]:size-4.5',
				'icon-xs': 'size-5 [&_svg]:size-3',
				'icon-sm': 'size-7 [&_svg]:size-3.5',
				icon: 'size-9 [&_svg]:size-4',
				'icon-lg': 'size-11 [&_svg]:size-4.5'
			}
		},
		defaultVariants: { variant: 'default', size: 'default' }
	});

	export type ButtonVariant = VariantProps<typeof buttonVariants>['variant'];
	export type ButtonSize = VariantProps<typeof buttonVariants>['size'];

	export type ButtonProps = WithElementRef<HTMLButtonAttributes> &
		WithElementRef<HTMLAnchorAttributes> & { variant?: ButtonVariant; size?: ButtonSize };
</script>

<script lang="ts">
	import { cn } from '..';

	let {
		class: className,
		variant = 'default',
		size = 'default',
		ref = $bindable(null),
		href = undefined,
		disabled,
		children,
		...restProps
	}: ButtonProps = $props();
</script>

{#if href}
	<a
		bind:this={ref}
		data-slot="button"
		class={cn(buttonVariants({ variant, size }), className)}
		href={disabled ? undefined : href}
		aria-disabled={disabled}
		role={disabled ? 'link' : undefined}
		tabindex={disabled ? -1 : undefined}
		{...restProps}
	>
		{@render children?.()}
	</a>
{:else}
	<button
		bind:this={ref}
		data-slot="button"
		class={cn(buttonVariants({ variant, size }), className)}
		{disabled}
		{...restProps}
	>
		{@render children?.()}
	</button>
{/if}
