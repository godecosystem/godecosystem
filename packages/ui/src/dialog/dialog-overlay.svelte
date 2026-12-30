<script module lang="ts">
	import { tv } from 'tailwind-variants';

	export const dialogOverlayVariants = tv({
		base: 'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 fixed inset-0 z-40 bg-black/50 backdrop-blur-xs'
	});
</script>

<script lang="ts">
	import { Dialog as DialogPrimitive } from 'bits-ui';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: DialogPrimitive.OverlayProps = $props();
</script>

<DialogPrimitive.Overlay
	bind:ref
	data-slot="dialog-overlay"
	class={cn(dialogOverlayVariants(), className)}
	{...restProps}
/>
