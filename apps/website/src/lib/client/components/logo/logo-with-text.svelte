<script lang="ts">
	import { cn } from '@repo/ui';
	import type { HTMLAttributes } from 'svelte/elements';

	import { appConfig } from '#lib/shared/config/app/app.config.js';

	import Logo from './logo.svelte';

	type Props = {
		textClass?: string;
	} & HTMLAttributes<HTMLDivElement>;

	let { class: className, textClass, ...restProps }: Props = $props();
</script>

<div class={cn('flex items-center gap-2', className)} {...restProps}>
	<Logo />
	<span class={cn('truncate text-xl font-bold', textClass)}>{appConfig.name}</span>
</div>
