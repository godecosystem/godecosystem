<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';

	import type { ButtonProps } from '../button';
	import type { EmblaContext } from './carousel-context.svelte';

	export type CarouselNextProps = Omit<ButtonProps, 'href' | 'type' | 'onclick' | 'onkeydown'> &
		Pick<HTMLAttributes<HTMLButtonElement | HTMLAnchorElement>, 'onclick' | 'onkeydown'> & {
			context?: EmblaContext;
		};
</script>

<script lang="ts">
	import ArrowRight from '@lucide/svelte/icons/arrow-right';

	import { cn } from '..';
	import { Button } from '../button';
	import { getEmbla, hasEmbla } from './carousel-context.svelte';

	let {
		ref = $bindable(null),
		variant = 'outline',
		size = 'icon',
		class: className,
		disabled = false,
		onclick,
		onkeydown,
		children,
		context,
		...restProps
	}: CarouselNextProps = $props();

	const inheritedContext = hasEmbla() ? getEmbla() : undefined;
	const embla = $derived(context ?? inheritedContext);

	function handleClick(event: Parameters<NonNullable<CarouselNextProps['onclick']>>[0]) {
		onclick?.(event);
		if (!event.defaultPrevented) embla?.scrollNext();
	}

	function handleKeydown(event: Parameters<NonNullable<CarouselNextProps['onkeydown']>>[0]) {
		onkeydown?.(event);
		embla?.onKeydown(event);
	}
</script>

<Button
	bind:ref
	{variant}
	{size}
	class={cn('rounded-full', embla?.orientation === 'vertical' && 'rotate-90', className)}
	aria-label="Next slide"
	{...restProps}
	type="button"
	data-slot="carousel-next"
	disabled={disabled || !embla?.canScrollNext}
	onclick={handleClick}
	onkeydown={handleKeydown}
>
	{#if children}
		{@render children()}
	{:else}
		<ArrowRight aria-hidden="true" />
	{/if}
</Button>
