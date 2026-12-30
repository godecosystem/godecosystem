<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		label = 'Count',
		initial = 0,
		disabled = false,
		href,
		children
	}: {
		label?: string;
		initial?: number;
		disabled?: boolean;
		href?: string;
		children?: Snippet;
	} = $props();
	let count = $state(0);
</script>

<button type="button" {disabled} onclick={() => count++}>{label}: {initial + count}</button>
{#if href}<a {href}>Link</a>{/if}
{@render children?.()}
