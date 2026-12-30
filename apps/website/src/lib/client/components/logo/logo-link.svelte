<script lang="ts">
	import { resolve } from '$app/paths';
	import { cn } from '@repo/ui';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	import LogoWithText from './logo-with-text.svelte';
	import Logo from './logo.svelte';

	type Props = {
		showText?: boolean;
		textClass?: string;
	} & HTMLAnchorAttributes;

	let {
		href = resolve('/(app)'),
		showText = true,
		class: className,
		textClass,
		...restProps
	}: Props = $props();
</script>

<!-- The caller may supply an external URL; the default is resolved above. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<a
	{href}
	class={cn(
		'group text-primary hover:text-foreground focus-visible:text-foreground rounded px-2 py-1 transition-all active:translate-y-px',
		className
	)}
	{...restProps}
>
	{#if showText}
		<LogoWithText {textClass} />
	{:else}
		<Logo />
	{/if}
</a>
<!-- eslint-enable svelte/no-navigation-without-resolve -->
