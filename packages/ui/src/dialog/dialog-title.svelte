<script module lang="ts">
	import { tv } from 'tailwind-variants';

	export const dialogTitleVariants = tv({
		base: 'text-lg leading-none font-semibold'
	});
</script>

<script lang="ts">
	import { Dialog as DialogPrimitive } from 'bits-ui';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: DialogPrimitive.TitleProps = $props();
</script>

<DialogPrimitive.Title
	bind:ref
	data-slot="dialog-title"
	class={cn(dialogTitleVariants(), className)}
	{...restProps}
/>
