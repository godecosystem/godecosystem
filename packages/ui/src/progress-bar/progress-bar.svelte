<script lang="ts" module>
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	export type ProgressBarProps = WithElementRef<HTMLAttributes<HTMLSpanElement>> & {
		value: number;
		maxValue?: number;
	};
</script>

<script lang="ts">
	import { cn } from '..';

	let {
		ref = $bindable(null),
		value,
		maxValue = 1,
		class: className,
		children,
		...restProps
	}: ProgressBarProps = $props();

	const displayedValue = $derived.by(() => {
		if (!Number.isFinite(maxValue) || maxValue <= 0) {
			throw new RangeError('ProgressBar maxValue must be a finite number greater than zero');
		}
		if (!Number.isFinite(value)) {
			throw new RangeError('ProgressBar value must be a finite number');
		}
		return Math.min(maxValue, Math.max(0, value));
	});
</script>

<span
	bind:this={ref}
	class={cn('bg-muted relative block h-1 w-full overflow-hidden rounded-full', className)}
	{...restProps}
	data-slot="progress-bar"
	role="progressbar"
	aria-valuemin={0}
	aria-valuemax={maxValue}
	aria-valuenow={displayedValue}
	style:--progress-bar-fraction={displayedValue / maxValue}
>
	{@render children?.()}
</span>
