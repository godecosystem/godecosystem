<script lang="ts">
	import { Select as SelectPrimitive, type WithoutChild } from 'bits-ui';

	import { cn } from '..';
	import { Button, type ButtonSize, type ButtonVariant } from '../button';
	import SelectIcon from './select-icon.svelte';

	let {
		ref = $bindable(null),
		class: className,
		children,
		size = 'default',
		variant = 'outline',
		...restProps
	}: WithoutChild<SelectPrimitive.TriggerProps> & {
		size?: ButtonSize;
		variant?: ButtonVariant;
	} = $props();
</script>

<SelectPrimitive.Trigger
	bind:ref
	data-slot="select-trigger"
	data-size={size}
	class={cn(
		'group data-[state=open]:border-border-active data-[state=open]:bg-muted justify-between',
		className
	)}
	{...restProps}
>
	{#snippet child({ props })}
		<Button {variant} {size} {...props}>
			{@render children?.()}
			<SelectIcon />
		</Button>
	{/snippet}
</SelectPrimitive.Trigger>
