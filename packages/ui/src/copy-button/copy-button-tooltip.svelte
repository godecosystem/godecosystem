<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check';
	import CopyIcon from '@lucide/svelte/icons/copy';
	import { mergeProps } from 'bits-ui';

	import * as Tooltip from '../tooltip';
	import CopyButton from './copy-button.svelte';
	import type { CopyButtonProps } from './copy-button.svelte';

	type Props = Omit<CopyButtonProps, 'content'> &
		(
			| { content: CopyButtonProps['content']; child?: never }
			| { content?: never; child: NonNullable<Tooltip.TriggerProps['child']> }
		);

	let {
		class: className,
		content,
		child: trigger,
		timeout = 3000,
		copied = $bindable(false),
		variant = 'outline',
		size = 'icon-sm',
		children,
		...restProps
	}: Props = $props();

	function omitOnclick<T extends object>(props: T): Omit<T, 'onclick'> {
		const { onclick, ...rest } = props as T & { onclick?: unknown };
		void onclick;
		return rest as Omit<T, 'onclick'>;
	}
</script>

<Tooltip.Provider>
	<Tooltip.Root disableCloseOnTriggerClick>
		<Tooltip.Trigger>
			{#snippet child({ props })}
				{#if trigger}
					{@render trigger({ props })}
				{:else if content !== undefined}
					{@const mergedProps = omitOnclick(mergeProps(props, restProps))}
					<CopyButton
						aria-label="Copy to clipboard"
						{content}
						{timeout}
						{variant}
						{size}
						class={className}
						{...mergedProps}
						bind:copied
					>
						{#if children}
							{@render children({ copied })}
						{:else if copied}
							<CheckIcon />
						{:else}
							<CopyIcon />
						{/if}
					</CopyButton>
				{/if}
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Content role="tooltip">
			{copied ? 'Copied!' : 'Copy to clipboard'}
		</Tooltip.Content>
	</Tooltip.Root>
</Tooltip.Provider>
