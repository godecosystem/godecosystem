<script lang="ts">
	import { AlertDialog as AlertDialogPrimitive } from 'bits-ui';

	import { cn } from '..';
	import { Button, type ButtonSize, type ButtonVariant } from '../button';

	let {
		ref = $bindable(null),
		class: className,
		variant = 'outline',
		size = 'default',
		children,
		...restProps
	}: AlertDialogPrimitive.CancelProps & {
		variant?: ButtonVariant;
		size?: ButtonSize;
	} = $props();
</script>

<AlertDialogPrimitive.Cancel
	bind:ref
	data-slot="alert-dialog-cancel"
	class={cn('', className)}
	{...restProps}
>
	{#snippet child({ props })}
		<Button {variant} {size} {...props}>
			{@render children?.()}
		</Button>
	{/snippet}
</AlertDialogPrimitive.Cancel>
