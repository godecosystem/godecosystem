<script lang="ts">
	import type { ClassValue } from 'clsx';

	import { cn } from '../..';
	import { View, type ViewMargin, type ViewProps } from '../index';

	let {
		once = false,
		threshold,
		beforeView = 'opacity-0',
		afterView = 'opacity-50',
		margin,
		defaults = false,
		defaultElement = false,
		onViewChange,
		onInView,
		onOutView
	}: {
		once?: boolean;
		threshold?: number;
		beforeView?: ClassValue;
		afterView?: ClassValue;
		margin?: ViewMargin;
		defaults?: boolean;
		defaultElement?: boolean;
		onViewChange?: ViewProps['onViewChange'];
		onInView?: ViewProps['onInView'];
		onOutView?: ViewProps['onOutView'];
	} = $props();

	let marginProps = $derived(defaults ? {} : { margin: margin ?? { bottom: -10 } });
</script>

{#if defaultElement}
	<View
		{beforeView}
		{afterView}
		{...marginProps}
		{threshold}
		{once}
		{onViewChange}
		{onInView}
		{onOutView}
		class="opacity-100"
		id="view"
	>
		Default content
	</View>
{:else}
	<View
		{beforeView}
		{afterView}
		{...marginProps}
		{threshold}
		{once}
		{onViewChange}
		{onInView}
		{onOutView}
		class="view-base"
		id="custom-view"
	>
		{#snippet child({ props })}
			<button type="button" {...props} class={cn('opacity-100', props.class)}
				>Test button</button
			>
		{/snippet}
	</View>
{/if}
