<script lang="ts">
	import { Button, type ButtonProps } from '../button';
	import { getButtonGroupContext } from './button-group-context';

	let { ref = $bindable(null), variant, size, ...restProps }: ButtonProps = $props();

	const group = getButtonGroupContext();
</script>

<Button
	bind:ref
	data-slot="button-group-item"
	variant={variant ?? group.variant}
	size={size ?? group.size}
	{...restProps}
/>
