<script lang="ts" module>
	import { tv } from 'tailwind-variants';

	import type { ButtonSize, ButtonVariant } from '../button';

	export type ToggleVariant = ButtonVariant;
	export type ToggleSize = ButtonSize;

	// Pressed-state styling layered on top of the matching button variant; shared with toggle-group items.
	const pressedVariants = {
		default: 'data-[state=on]:bg-primary/80 data-[state=on]:shadow-inner',
		secondary: 'data-[state=on]:bg-secondary/80 data-[state=on]:shadow-inner',
		destructive: 'data-[state=on]:bg-destructive/80 data-[state=on]:shadow-inner',
		outline:
			'data-[state=on]:bg-muted data-[state=on]:border-border-active data-[state=on]:shadow-inner',
		'outline-background':
			'data-[state=on]:bg-muted data-[state=on]:border-foreground data-[state=on]:shadow-inner',
		'outline-destructive':
			'data-[state=on]:bg-destructive/10 data-[state=on]:border-destructive data-[state=on]:text-destructive data-[state=on]:shadow-inner',
		ghost: 'data-[state=on]:bg-muted data-[state=on]:text-foreground',
		link: 'data-[state=on]:underline',
		foreground: 'data-[state=on]:bg-foreground/80 data-[state=on]:shadow-inner',
		muted: 'data-[state=on]:bg-muted/80 data-[state=on]:shadow-inner',
		flat: 'data-[state=on]:text-primary'
	} satisfies Record<NonNullable<ButtonVariant>, string>;

	export const toggleVariants = tv({
		variants: { variant: pressedVariants },
		defaultVariants: { variant: 'outline' }
	});
</script>

<script lang="ts">
	import { Toggle as TogglePrimitive, type WithoutChild } from 'bits-ui';

	import { cn } from '..';
	import { Button } from '../button';

	let {
		ref = $bindable(null),
		pressed = $bindable(false),
		class: className,
		variant = 'outline',
		size = 'icon',
		children,
		...restProps
	}: WithoutChild<TogglePrimitive.RootProps> & {
		variant?: ToggleVariant;
		size?: ToggleSize;
	} = $props();
</script>

<TogglePrimitive.Root bind:ref bind:pressed {...restProps}>
	{#snippet child({ props })}
		<Button
			{...props}
			{variant}
			{size}
			data-slot="toggle"
			class={cn(toggleVariants({ variant }), className)}
		>
			{@render children?.({ pressed })}
		</Button>
	{/snippet}
</TogglePrimitive.Root>
