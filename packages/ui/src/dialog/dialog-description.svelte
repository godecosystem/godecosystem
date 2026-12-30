<script module lang="ts">
	import { tv } from 'tailwind-variants';

	export const dialogDescriptionVariants = tv({
		base: 'text-muted-foreground *:[a]:hover:text-foreground text-sm *:[a]:underline *:[a]:underline-offset-3'
	});
</script>

<script lang="ts">
	import { Dialog as DialogPrimitive } from 'bits-ui';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: DialogPrimitive.DescriptionProps = $props();
</script>

<DialogPrimitive.Description
	bind:ref
	data-slot="dialog-description"
	class={cn(dialogDescriptionVariants(), className)}
	{...restProps}
/>
