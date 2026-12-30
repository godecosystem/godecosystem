<script module lang="ts">
	import { tv } from 'tailwind-variants';

	export const dialogXVariants = tv({
		base: 'hover:text-destructive'
	});
</script>

<script lang="ts">
	import XIcon from '@lucide/svelte/icons/x';
	import { Dialog as DialogPrimitive } from 'bits-ui';

	import { cn } from '..';
	import Button from '../button';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: DialogPrimitive.CloseProps = $props();
</script>

<DialogPrimitive.Close class={cn(dialogXVariants(), className)} {...restProps}>
	{#snippet child({ props })}
		<Button variant="outline-background" size="icon-sm" {...props} data-dialog-content-close>
			<XIcon />
		</Button>
	{/snippet}
</DialogPrimitive.Close>
