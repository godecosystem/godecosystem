<script lang="ts">
	import WrapTextIcon from '@lucide/svelte/icons/text-wrap';
	import { mergeProps } from 'bits-ui';
	import type { ComponentProps } from 'svelte';

	import { Toggle } from '../toggle';
	import * as Tooltip from '../tooltip';

	let {
		pressed = $bindable(false),
		ref = $bindable(null),
		size = 'icon-sm',
		variant = 'outline',
		class: className,
		children,
		...restProps
	}: ComponentProps<typeof Toggle> = $props();
</script>

<Tooltip.Provider>
	<Tooltip.Root disableCloseOnTriggerClick>
		<Tooltip.Trigger>
			{#snippet child({ props })}
				<Toggle
					aria-label="Wrap code"
					{...mergeProps(props, restProps)}
					class={className}
					{size}
					{variant}
					bind:pressed
					bind:ref
				>
					{#if children}
						{@render children({ pressed })}
					{:else}
						<WrapTextIcon />
					{/if}
				</Toggle>
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Content>{pressed ? 'Unwrap code' : 'Wrap code'}</Tooltip.Content>
	</Tooltip.Root>
</Tooltip.Provider>
