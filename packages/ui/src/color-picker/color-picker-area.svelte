<script lang="ts">
	import { getColorPicker } from './color-picker-context.svelte';

	const colorPicker = getColorPicker();

	let pointerId: number | null = null;
	let dragPosition = $state<{ s: number; v: number } | null>(null);
	let pad: HTMLButtonElement | null = $state(null);

	const marker = $derived(dragPosition ?? colorPicker.hsv);

	function clampPercent(value: number) {
		return Math.min(100, Math.max(0, value));
	}

	function updateFromClientCoords(clientX: number, clientY: number) {
		if (!pad) return;

		const rect = pad.getBoundingClientRect();
		if (rect.width === 0 || rect.height === 0) return;

		const s = clampPercent(((clientX - rect.left) / rect.width) * 100);
		const v = clampPercent(((rect.bottom - clientY) / rect.height) * 100);
		dragPosition = { s, v };

		const roundedS = Math.round(s);
		const roundedV = Math.round(v);
		if (roundedS !== colorPicker.hsv.s || roundedV !== colorPicker.hsv.v) {
			colorPicker.setHsv({ s: roundedS, v: roundedV });
		}
	}

	function startDragging(event: PointerEvent) {
		if (pointerId !== null || event.button !== 0) return;

		event.preventDefault();
		pointerId = event.pointerId;
		pad?.setPointerCapture(event.pointerId);
		pad?.focus();
		updateFromClientCoords(event.clientX, event.clientY);
	}

	function stopDragging(event: PointerEvent) {
		if (event.pointerId !== pointerId) return;
		if (event.type === 'pointerup') updateFromClientCoords(event.clientX, event.clientY);
		pointerId = null;
		dragPosition = null;
		if (pad?.hasPointerCapture(event.pointerId)) {
			pad.releasePointerCapture(event.pointerId);
		}
	}

	function handleMove(event: PointerEvent) {
		if (event.pointerId !== pointerId) return;
		updateFromClientCoords(event.clientX, event.clientY);
	}

	function handleKeydown(event: KeyboardEvent) {
		if (pointerId !== null) return;
		const step = event.shiftKey ? 10 : 1;
		let s = colorPicker.hsv.s;
		let v = colorPicker.hsv.v;

		switch (event.key) {
			case 'ArrowRight':
				s = Math.min(100, s + step);
				break;
			case 'ArrowLeft':
				s = Math.max(0, s - step);
				break;
			case 'ArrowUp':
				v = Math.min(100, v + step);
				break;
			case 'ArrowDown':
				v = Math.max(0, v - step);
				break;
			default:
				return;
		}

		event.preventDefault();
		colorPicker.setHsv({ s, v });
	}
</script>

<button
	bind:this={pad}
	type="button"
	data-slot="color-picker-area"
	aria-label="Saturation and brightness selector"
	aria-roledescription="2D color field"
	class="focus-visible:ring-ring relative aspect-video w-full cursor-pointer touch-none rounded border shadow-xs focus-visible:ring-2 focus-visible:outline-none"
	style="background:
		linear-gradient(to top, black, transparent),
		linear-gradient(to right, white, hsl({colorPicker.hsv.h}, 100%, 50%));"
	onpointerdown={startDragging}
	onpointermove={handleMove}
	onpointerup={stopDragging}
	onpointercancel={stopDragging}
	onlostpointercapture={stopDragging}
	onkeydown={handleKeydown}
>
	<span
		aria-hidden="true"
		data-slot="color-picker-area-marker"
		class="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md"
		style:left={`${marker.s}%`}
		style:top={`${100 - marker.v}%`}
		style:background-color={colorPicker.hex}
	></span>
</button>
