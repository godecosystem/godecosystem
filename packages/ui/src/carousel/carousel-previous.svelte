<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';

	import type { ButtonProps } from '../button';
	import type { EmblaContext } from './carousel-context.svelte';

	export type CarouselPreviousProps = Omit<
		ButtonProps,
		'href' | 'type' | 'onclick' | 'onkeydown'
	> &
		Pick<HTMLAttributes<HTMLButtonElement | HTMLAnchorElement>, 'onclick' | 'onkeydown'> & {
			context?: EmblaContext;
		};
</script>

<script lang="ts">
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';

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
	}: CarouselPreviousProps = $props();

	const inheritedContext = hasEmbla() ? getEmbla() : undefined;
	const embla = $derived(context ?? inheritedContext);

	function handleClick(event: Parameters<NonNullable<CarouselPreviousProps['onclick']>>[0]) {
		onclick?.(event);
		if (!event.defaultPrevented) embla?.scrollPrev();
	}

	function handleKeydown(event: Parameters<NonNullable<CarouselPreviousProps['onkeydown']>>[0]) {
		onkeydown?.(event);
		embla?.onKeydown(event);
	}
</script>

<Button
	bind:ref
	{variant}
	{size}
	class={cn('rounded-full', embla?.orientation === 'vertical' && 'rotate-90', className)}
	aria-label="Previous slide"
	{...restProps}
	type="button"
	data-slot="carousel-previous"
	disabled={disabled || !embla?.canScrollPrev}
	onclick={handleClick}
	onkeydown={handleKeydown}
>
	{#if children}
		{@render children()}
	{:else}
		<ArrowLeft aria-hidden="true" />
	{/if}
</Button>
