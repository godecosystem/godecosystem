<script lang="ts">
	import { cn } from '@repo/ui';
	import type { HTMLAttributes } from 'svelte/elements';

	import { appConfig } from '#lib/shared/config/app/app.config.js';

	import Logo from './logo.svelte';

	type Props = {
		textClass?: string;
	} & HTMLAttributes<HTMLSpanElement>;

	let { class: className, textClass, ...restProps }: Props = $props();
</script>

<span
	class={cn('inline-flex items-center text-2xl leading-none font-bold', className)}
	{...restProps}
>
	<span class="sr-only">{appConfig.name}</span>
	<span aria-hidden="true" class="inline-flex items-center gap-1 whitespace-nowrap">
		<Logo
			class="group-hover:bg-foreground group-focus-visible:bg-foreground transition-[background-color]"
		/>
		<span
			class={cn(
				'group-hover:text-foreground group-focus-visible:text-foreground transition-[color]',
				textClass
			)}>{appConfig.name.slice(1)}</span
		>
	</span>
</span>
