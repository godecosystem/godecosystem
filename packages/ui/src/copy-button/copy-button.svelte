<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';

	import type { ButtonProps } from '../button';

	export type CopyButtonChildSnippetProps = { copied: boolean };

	export type CopyButtonProps = Omit<ButtonProps, 'children' | 'onclick' | 'href'> & {
		class?: ClassValue;
		content: string | (() => string | Promise<string>);
		timeout?: number;
		copied?: boolean;
		children?: Snippet<[CopyButtonChildSnippetProps]>;
	};
</script>

<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check';
	import CopyIcon from '@lucide/svelte/icons/copy';
	import XIcon from '@lucide/svelte/icons/x';
	import { onDestroy } from 'svelte';

	import { cn } from '..';
	import { Button } from '../button';

	let {
		class: className,
		content,
		timeout = 3000,
		copied = $bindable(false),
		variant = 'outline',
		size = 'default',
		children,
		...restProps
	}: CopyButtonProps = $props();

	let errorMessage = $state<string | null>(null);
	let copyTimeout: ReturnType<typeof setTimeout> | undefined;
	let iconOnly = $derived(size === 'icon' || size === 'icon-sm' || size === 'icon-lg');

	async function copyToClipboard() {
		if (copied) return;

		errorMessage = null;
		try {
			const textToCopy = typeof content === 'function' ? await content() : content;
			await navigator.clipboard.writeText(textToCopy);
			if (timeout > 0) {
				copied = true;
				if (copyTimeout) clearTimeout(copyTimeout);
				copyTimeout = setTimeout(() => (copied = false), timeout);
			}
		} catch (cause) {
			console.error('Failed to copy to clipboard', cause);
			errorMessage = 'Could not copy. Check clipboard permissions and copy manually.';
		}
	}

	onDestroy(() => {
		if (copyTimeout) clearTimeout(copyTimeout);
	});
</script>

<Button
	type="button"
	data-slot="copy-button"
	{variant}
	{size}
	class={cn('shrink-0', errorMessage && 'text-destructive', className)}
	{...restProps}
	aria-label={errorMessage ?? restProps['aria-label']}
	title={errorMessage ?? restProps.title}
	onclick={copyToClipboard}
>
	{#if errorMessage}
		<XIcon aria-hidden="true" />
	{:else if children}
		{@render children({ copied })}
	{:else if copied}
		<CheckIcon />
		{#if !iconOnly}Copied!{/if}
	{:else}
		<CopyIcon />
		{#if !iconOnly}Copy{/if}
	{/if}
</Button>
