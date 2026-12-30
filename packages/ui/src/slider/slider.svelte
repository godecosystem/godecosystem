<script lang="ts" module>
	import { type WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	export type SliderProps = WithElementRef<HTMLAttributes<HTMLSpanElement>> & {
		value: number;
		maxValue?: number;
		disabled?: boolean;
		canSeek?: boolean;
		canCancel?: boolean;
		seekValue?: number;
		isActive?: boolean;
		step?: number;
		orientation?: 'horizontal' | 'vertical';
		onValueChange?: (value: number) => void;
		onValueCommit?: (value: number) => void;
	};
</script>

<script lang="ts">
	import { onDestroy } from 'svelte';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		value = $bindable(),
		seekValue = $bindable(0),
		isActive = $bindable(false),
		maxValue = 1,
		children,
		class: className,
		'data-slot': dataSlot = 'slider',
		canSeek = false,
		canCancel = true,
		disabled = false,
		step,
		orientation = 'horizontal',
		tabindex = 0,
		onValueChange,
		onValueCommit,
		onpointerdown,
		onpointermove,
		onpointerup,
		onpointercancel,
		onlostpointercapture,
		onkeydown,
		onblur,
		...restProps
	}: SliderProps = $props();

	let savedValue = 0;
	let dragOrientation: NonNullable<SliderProps['orientation']> = 'horizontal';
	let pointerId: number | null = null;
	let contentRef: HTMLSpanElement | undefined;
	let pointerFocus = $state(false);
	const displayedValue = $derived.by(() => {
		if (!Number.isFinite(maxValue) || maxValue <= 0) {
			throw new RangeError('Slider maxValue must be a finite number greater than zero');
		}
		if (step !== undefined && (!Number.isFinite(step) || step <= 0)) {
			throw new RangeError('Slider step must be a finite number greater than zero');
		}
		if (!Number.isFinite(value) || !Number.isFinite(seekValue)) {
			throw new RangeError('Slider value and seekValue must be finite numbers');
		}
		return Math.min(maxValue, Math.max(0, isActive && canSeek ? seekValue : value));
	});

	function normalize(next: number): number {
		if (next <= 0) return 0;
		if (next >= maxValue) return maxValue;
		const snapped = step === undefined ? next : Math.round(next / step) * step;
		return Math.min(maxValue, Math.max(0, snapped));
	}

	function updateValue(next: number) {
		if (value === next) return;
		value = next;
		onValueChange?.(next);
	}

	function releasePointer() {
		const id = pointerId;
		pointerId = null;
		if (id !== null && ref?.hasPointerCapture(id)) ref.releasePointerCapture(id);
	}

	function finish(cancelled: boolean) {
		if (!isActive) return;
		if (cancelled) {
			if (!canSeek) updateValue(savedValue);
		} else {
			if (canSeek) updateValue(normalize(seekValue));
			onValueCommit?.(value);
		}
		isActive = false;
		seekValue = 0;
		releasePointer();
	}

	function movePointer(event: PointerEvent) {
		if (!ref || !contentRef) return;
		const { left, width, bottom, height } = contentRef.getBoundingClientRect();
		if ((orientation === 'horizontal' ? width : height) === 0) return;
		let fraction =
			orientation === 'vertical'
				? (bottom - event.clientY) / height
				: (event.clientX - left) / width;
		if (orientation === 'horizontal' && getComputedStyle(ref).direction === 'rtl')
			fraction = 1 - fraction;
		const next = normalize(fraction * maxValue);
		if (canSeek) seekValue = next;
		else updateValue(next);
	}

	function handlePointerDown(event: Parameters<NonNullable<SliderProps['onpointerdown']>>[0]) {
		onpointerdown?.(event);
		if (event.defaultPrevented || disabled || event.button !== 0 || pointerId !== null) return;
		pointerFocus = true;
		savedValue = value;
		dragOrientation = orientation;
		seekValue = value;
		pointerId = event.pointerId;
		isActive = true;
		event.currentTarget.setPointerCapture(event.pointerId);
		movePointer(event);
	}

	function handlePointerMove(event: Parameters<NonNullable<SliderProps['onpointermove']>>[0]) {
		onpointermove?.(event);
		if (!event.defaultPrevented && !disabled && pointerId === event.pointerId)
			movePointer(event);
	}

	function handlePointerUp(event: Parameters<NonNullable<SliderProps['onpointerup']>>[0]) {
		onpointerup?.(event);
		if (pointerId !== event.pointerId) return;
		if (!event.defaultPrevented) movePointer(event);
		finish(event.defaultPrevented);
	}

	function handlePointerCancel(
		event: Parameters<NonNullable<SliderProps['onpointercancel']>>[0]
	) {
		onpointercancel?.(event);
		if (pointerId === event.pointerId) finish(true);
	}

	function handleLostCapture(
		event: Parameters<NonNullable<SliderProps['onlostpointercapture']>>[0]
	) {
		onlostpointercapture?.(event);
		if (pointerId === event.pointerId) finish(true);
	}

	function handleKeydown(event: Parameters<NonNullable<SliderProps['onkeydown']>>[0]) {
		pointerFocus = false;
		onkeydown?.(event);
		if (
			event.defaultPrevented ||
			disabled ||
			isActive ||
			event.altKey ||
			event.ctrlKey ||
			event.metaKey
		)
			return;
		const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
		const offset = (steps: number) => {
			if (step === undefined) return displayedValue + (steps / 100) * maxValue;
			const gridValue = Number((displayedValue / step).toPrecision(15));
			return ((steps > 0 ? Math.floor(gridValue) : Math.ceil(gridValue)) + steps) * step;
		};
		let next: number;
		switch (event.key) {
			case 'ArrowRight':
				if (orientation === 'vertical') return;
				next = offset(rtl ? -1 : 1);
				break;
			case 'ArrowLeft':
				if (orientation === 'vertical') return;
				next = offset(rtl ? 1 : -1);
				break;
			case 'ArrowUp':
				next = offset(1);
				break;
			case 'ArrowDown':
				next = offset(-1);
				break;
			case 'PageUp':
				next = offset(10);
				break;
			case 'PageDown':
				next = offset(-10);
				break;
			case 'Home':
				next = 0;
				break;
			case 'End':
				next = maxValue;
				break;
			default:
				return;
		}
		event.preventDefault();
		const nextValue = normalize(next);
		if (nextValue !== value) {
			updateValue(nextValue);
			onValueCommit?.(value);
		}
	}

	function handleBlur(event: Parameters<NonNullable<SliderProps['onblur']>>[0]) {
		pointerFocus = false;
		onblur?.(event);
	}

	function handleEscape(event: KeyboardEvent) {
		if (event.key !== 'Escape' || event.defaultPrevented || !isActive || !canCancel) return;
		event.preventDefault();
		finish(true);
	}

	function handleContextMenu(event: MouseEvent) {
		if (!isActive || !canCancel) return;
		event.preventDefault();
		finish(true);
	}

	$effect(() => {
		if ((disabled || orientation !== dragOrientation) && isActive) finish(true);
	});

	onDestroy(() => {
		releasePointer();
		isActive = false;
		seekValue = 0;
	});
</script>

<svelte:window onkeydown={handleEscape} oncontextmenu={handleContextMenu} />

<span
	bind:this={ref}
	class={cn(
		'group focus-visible:ring-ring/50 relative block cursor-pointer touch-none content-center rounded p-2 outline-none select-none focus-visible:ring-3 data-disabled:cursor-not-allowed data-disabled:opacity-50 focus-visible:data-[pointer-focus=true]:[box-shadow:none]',
		orientation === 'horizontal' ? 'w-full' : 'h-full w-fit',
		className
	)}
	{...restProps}
	data-slot={dataSlot}
	data-orientation={orientation}
	data-active={isActive}
	data-pointer-focus={pointerFocus}
	data-disabled={disabled ? '' : undefined}
	tabindex={disabled ? -1 : tabindex}
	aria-valuemin={0}
	aria-valuemax={maxValue}
	aria-valuenow={displayedValue}
	aria-disabled={disabled}
	aria-orientation={orientation}
	role="slider"
	style:--slider-percentage={`${(displayedValue / maxValue) * 100}%`}
	onpointerdown={handlePointerDown}
	onpointermove={handlePointerMove}
	onpointerup={handlePointerUp}
	onpointercancel={handlePointerCancel}
	onlostpointercapture={handleLostCapture}
	onkeydown={handleKeydown}
	onblur={handleBlur}
>
	<span
		bind:this={contentRef}
		class="relative block group-data-[orientation=vertical]:h-full"
		data-slot="slider-content"
	>
		{@render children?.()}
	</span>
</span>
