<script lang="ts">
	import { resolve } from '$app/paths';
	import { cn } from '@repo/ui';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	import { appConfig } from '#lib/shared/config/app/app.config.js';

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
		'aria-label': ariaLabel,
		'aria-labelledby': ariaLabelledby,
		...restProps
	}: Props = $props();
</script>

<!-- The caller may supply an external URL; the default is resolved above. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<a
	{href}
	aria-label={ariaLabel ?? (ariaLabelledby ? undefined : appConfig.name)}
	aria-labelledby={ariaLabelledby}
	class={cn(
		'group text-primary flex items-center justify-center rounded p-1.5 transition-[box-shadow,translate] active:translate-y-px',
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
