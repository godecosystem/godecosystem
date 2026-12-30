<script lang="ts">
	import EyeIcon from '@lucide/svelte/icons/eye';
	import EyeOffIcon from '@lucide/svelte/icons/eye-off';
	import type { WithElementRef } from 'bits-ui';
	import type { ClassValue, HTMLInputAttributes } from 'svelte/elements';

	import { cn } from '..';
	import * as Tooltip from '../tooltip';
	import { Input } from './';
	import type { InputSize } from './input.svelte';

	type Props = WithElementRef<Omit<HTMLInputAttributes, 'type' | 'files' | 'size'>> & {
		size?: InputSize;
		wrapperClass?: ClassValue;
		canHide?: boolean;
		visible?: boolean;
	};

	let {
		ref = $bindable(null),
		value = $bindable(),
		visible = $bindable(false),
		class: className,
		wrapperClass,
		canHide = true,
		disabled,
		...restProps
	}: Props = $props();

	const label = $derived(visible ? 'Hide password' : 'Show password');
</script>

<div class={cn('relative w-full', wrapperClass)}>
	<Input
		bind:ref
		bind:value
		type={canHide && visible ? 'text' : 'password'}
		{disabled}
		class={cn(canHide && 'pr-9', className)}
		{...restProps}
	/>
	{#if canHide}
		<Tooltip.Root disableCloseOnTriggerClick>
			<Tooltip.Trigger
				type="button"
				{disabled}
				aria-label={label}
				aria-pressed={visible}
				onclick={() => (visible = !visible)}
				class="text-muted-foreground hover:text-foreground absolute top-0 right-0 flex size-9 cursor-pointer items-center justify-center rounded-md transition-all active:translate-y-px disabled:pointer-events-none disabled:opacity-50"
			>
				<EyeOffIcon
					class={['absolute size-4 shrink-0 transition-all', visible && 'scale-0']}
				/>
				<EyeIcon class={['size-4 shrink-0 transition-all', !visible && 'scale-0']} />
			</Tooltip.Trigger>
			<Tooltip.Content side="top">{label}</Tooltip.Content>
		</Tooltip.Root>
	{/if}
</div>
