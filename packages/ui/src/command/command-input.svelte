<script lang="ts">
	import SearchIcon from '@lucide/svelte/icons/search';
	import { Command as CommandPrimitive } from 'bits-ui';

	import { cn } from '..';
	import * as InputGroup from '../input-group';
	let {
		ref = $bindable(null),
		class: className,
		value = $bindable(''),
		'data-slot': dataSlot = 'command-input',
		...restProps
	}: CommandPrimitive.InputProps = $props();
</script>

<InputGroup.Root>
	<CommandPrimitive.Input
		bind:value
		data-slot={dataSlot}
		class={cn(
			'w-full text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50',
			className
		)}
		{...restProps}
	>
		{#snippet child({ props })}
			<InputGroup.Input {...props} bind:value bind:ref />
		{/snippet}
	</CommandPrimitive.Input>
	<InputGroup.Addon>
		<SearchIcon
			class="text-muted-foreground group-hover/input-group:text-foreground group-has-[:is(input,textarea):focus-visible]/input-group:text-foreground size-4 shrink-0 transition-[color]"
		/>
	</InputGroup.Addon>
</InputGroup.Root>
