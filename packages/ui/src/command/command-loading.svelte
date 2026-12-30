<script lang="ts">
	import { Command as CommandPrimitive } from 'bits-ui';

	import { cn } from '..';
	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: CommandPrimitive.LoadingProps = $props();
</script>

<CommandPrimitive.Loading bind:ref class={cn('py-6 text-center text-sm', className)} {...restProps}>
	{#if children}
		{@render children()}
	{:else}
		Loading...
	{/if}
</CommandPrimitive.Loading>
