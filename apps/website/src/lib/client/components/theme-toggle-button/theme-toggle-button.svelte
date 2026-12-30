<script lang="ts">
	import Moon from '@lucide/svelte/icons/moon';
	import Sun from '@lucide/svelte/icons/sun';
	import { cn } from '@repo/ui';
	import { Button, type ButtonProps } from '@repo/ui/button';
	import * as Tooltip from '@repo/ui/tooltip';
	import { toggleMode } from 'mode-watcher';

	type Props = Tooltip.TriggerProps & ButtonProps;

	let {
		ref = $bindable(null),
		variant = 'ghost',
		size = 'icon',
		class: className,
		...restProps
	}: Props = $props();
</script>

<Tooltip.Root>
	<Tooltip.Trigger
		bind:ref
		onclick={toggleMode}
		aria-label="Toggle theme"
		class={cn('relative flex items-center overflow-hidden', className)}
		{...restProps}
	>
		{#snippet child({ props })}
			<Button {variant} {size} {...props}>
				<Sun
					class="translate-y-0 transition-[translate,opacity]! dark:translate-y-full dark:opacity-0"
				/>
				<Moon
					class="absolute -translate-y-full opacity-0 transition-[translate,opacity]! dark:translate-y-0 dark:opacity-100"
				/>
			</Button>
		{/snippet}
	</Tooltip.Trigger>
	<Tooltip.Content>Toggle Theme</Tooltip.Content>
</Tooltip.Root>
