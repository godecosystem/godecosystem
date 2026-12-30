<script lang="ts">
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import ChevronUpIcon from '@lucide/svelte/icons/chevron-up';
	import type { WithElementRef } from 'bits-ui';
	import { onDestroy, type Snippet } from 'svelte';
	import type { ClassValue, HTMLInputAttributes } from 'svelte/elements';
	// import Separator from '../separator';

	import { cn } from '..';
	import * as InputGroup from '../input-group';
	import type { InputSize } from './input.svelte';

	type Props = WithElementRef<
		Omit<HTMLInputAttributes, 'type' | 'size' | 'files'>,
		HTMLInputElement
	> & {
		size?: InputSize;
		wrapperClass?: ClassValue;
		start?: Snippet;
		increaseLabel?: string;
		decreaseLabel?: string;
		stepAmount?: number;
	};

	let {
		ref = $bindable(null),
		value = $bindable(),
		size = 'default',
		class: className,
		wrapperClass,
		start,
		increaseLabel = 'Increase value',
		decreaseLabel = 'Decrease value',
		stepAmount,
		disabled,
		readonly,
		step,
		...restProps
	}: Props = $props();

	let repeatTimer: ReturnType<typeof setTimeout> | undefined;
	let suppressClick = false;

	function stopRepeating() {
		clearTimeout(repeatTimer);
		repeatTimer = undefined;
	}

	onDestroy(stopRepeating);

	$effect(() => {
		if (disabled || readonly) stopRepeating();
	});

	function startRepeating(event: PointerEvent, direction: 'up' | 'down') {
		if (event.button !== 0 || disabled || readonly) return;
		event.preventDefault();
		stopRepeating();
		suppressClick = true;
		if (event.currentTarget instanceof HTMLElement && event.currentTarget.setPointerCapture) {
			event.currentTarget.setPointerCapture(event.pointerId);
		}
		ref?.focus();
		changeStep(direction);
		const repeat = () => {
			changeStep(direction);
			repeatTimer = setTimeout(repeat, 80);
		};
		repeatTimer = setTimeout(repeat, 400);
	}

	function handleClick(event: MouseEvent, direction: 'up' | 'down') {
		if (suppressClick && event.detail !== 0) {
			suppressClick = false;
			return;
		}
		suppressClick = false;
		changeStep(direction);
	}

	function changeStep(direction: 'up' | 'down') {
		const input = ref;
		if (!input || disabled || readonly) return;
		const previous = input.value;
		const originalStep = input.getAttribute('step');
		if (step === 'any') input.step = String(stepAmount ?? 1);
		try {
			if (direction === 'up') input.stepUp();
			else input.stepDown();
		} finally {
			if (step === 'any') {
				if (originalStep === null) input.removeAttribute('step');
				else input.setAttribute('step', originalStep);
			}
		}
		if (input.value !== previous) {
			input.dispatchEvent(new Event('input', { bubbles: true }));
			input.dispatchEvent(new Event('change', { bubbles: true }));
		}
	}
</script>

<InputGroup.Root class={cn(size === 'sm' ? 'h-7' : size === 'lg' ? 'h-11' : 'h-9', wrapperClass)}>
	{#if start}
		<InputGroup.Addon>{@render start()}</InputGroup.Addon>
	{/if}
	<InputGroup.Input
		bind:ref
		bind:value
		type="number"
		{size}
		{step}
		{disabled}
		{readonly}
		class={cn(
			'[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
			className
		)}
		{...restProps}
	/>
	<InputGroup.Addon align="inline-end" class="bg-card h-full flex-col gap-0 border-l p-0">
		<InputGroup.Button
			size="icon-xs"
			class="group h-1/2 w-6 rounded-none not-disabled:active:translate-y-0"
			aria-label={increaseLabel}
			disabled={disabled || readonly}
			tabindex={-1}
			onpointerdown={(event) => startRepeating(event, 'up')}
			onpointerup={stopRepeating}
			onpointercancel={stopRepeating}
			onlostpointercapture={stopRepeating}
			onclick={(event) => handleClick(event, 'up')}
		>
			<ChevronUpIcon
				class="size-3 transition-[translate] group-active:-translate-y-px"
				aria-hidden="true"
			/>
		</InputGroup.Button>
		<!-- <Separator /> -->
		<InputGroup.Button
			size="icon-xs"
			class="group h-1/2 w-6 rounded-none not-disabled:active:translate-y-0"
			aria-label={decreaseLabel}
			disabled={disabled || readonly}
			tabindex={-1}
			onpointerdown={(event) => startRepeating(event, 'down')}
			onpointerup={stopRepeating}
			onpointercancel={stopRepeating}
			onlostpointercapture={stopRepeating}
			onclick={(event) => handleClick(event, 'down')}
		>
			<ChevronDownIcon
				class="size-3 transition-[translate] group-active:translate-y-px"
				aria-hidden="true"
			/>
		</InputGroup.Button>
	</InputGroup.Addon>
</InputGroup.Root>
