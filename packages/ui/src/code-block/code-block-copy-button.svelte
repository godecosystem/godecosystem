<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import Copy from '@lucide/svelte/icons/copy';
	import { mergeProps } from 'bits-ui';
	import { onDestroy } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import { Button, type ButtonProps } from '../button';
	import { CopyButtonTooltip } from '../copy-button';

	type Props = Omit<ButtonProps, 'href' | 'type' | 'onclick'> &
		Pick<HTMLAttributes<HTMLButtonElement | HTMLAnchorElement>, 'onclick'> & {
			content: string;
			timeout?: number;
		};

	let {
		content,
		ref = $bindable(null),
		size = 'icon-sm',
		variant = 'outline',
		timeout = 3000,
		onclick,
		children,
		...restProps
	}: Props = $props();

	let status = $state('');
	let copied = $state(false);
	let copyTimeout: ReturnType<typeof setTimeout> | undefined;

	async function copy(event: Parameters<NonNullable<Props['onclick']>>[0]) {
		onclick?.(event);
		if (event.defaultPrevented) return;
		try {
			await navigator.clipboard.writeText(content);
			status = 'Copied!';
			if (copyTimeout) clearTimeout(copyTimeout);
			copied = timeout > 0;
			if (copied) {
				copyTimeout = setTimeout(() => {
					copied = false;
					status = '';
				}, timeout);
			}
		} catch (error) {
			if (copyTimeout) clearTimeout(copyTimeout);
			copied = false;
			status = `Copy failed: ${error instanceof Error ? error.message : String(error)}`;
		}
	}

	onDestroy(() => {
		if (copyTimeout) clearTimeout(copyTimeout);
	});
</script>

<CopyButtonTooltip bind:copied>
	{#snippet child({ props })}
		<Button
			bind:ref
			{size}
			{variant}
			aria-label="Copy code"
			{...mergeProps(props, restProps, { onclick: copy })}
			class={restProps.class}
			type="button"
		>
			{#if children}
				{@render children()}
			{:else if copied}
				<Check aria-hidden="true" />
			{:else}
				<Copy aria-hidden="true" />
			{/if}
		</Button>
	{/snippet}
</CopyButtonTooltip>
<span class="sr-only" role="status">{status}</span>
