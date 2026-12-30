<script lang="ts">
	import { Switch as SwitchPrimitive, type WithoutChildrenOrChild } from 'bits-ui';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		checked = $bindable(false),
		onCheckedChange,
		onclick,
		onkeydown,
		...restProps
	}: WithoutChildrenOrChild<SwitchPrimitive.RootProps> = $props();

	let thumbAnimation = $state<'checked' | 'unchecked'>();
	let animateNextChange = false;
</script>

<SwitchPrimitive.Root
	bind:ref
	bind:checked
	data-slot="switch"
	class={cn(
		'bg-muted data-[state=checked]:bg-primary data-[state=checked]:border-primary',
		'@container inline-flex h-4 w-8 shrink-0 items-center rounded-full border shadow transition-colors outline-none',
		className
	)}
	{...restProps}
	onclick={(event) => {
		animateNextChange = true;
		onclick?.(event);
	}}
	onkeydown={(event) => {
		if (event.key === 'Enter' || event.key === ' ') animateNextChange = true;
		onkeydown?.(event);
	}}
	onCheckedChange={(nextChecked) => {
		if (animateNextChange) thumbAnimation = nextChecked ? 'checked' : 'unchecked';
		animateNextChange = false;
		onCheckedChange?.(nextChecked);
	}}
>
	<SwitchPrimitive.Thumb
		data-slot="switch-thumb"
		data-animation={thumbAnimation}
		onanimationend={() => (thumbAnimation = undefined)}
		class={cn(
			'aspect-square h-[calc(100%-4px)] rounded-full ring-0',
			'bg-foreground data-[state=checked]:bg-primary-foreground',
			'translate-x-0.5 transition-transform duration-150 ease-out data-[state=checked]:translate-x-[calc(100cqw-100%-2px)] motion-reduce:transition-none'
		)}
	/>
</SwitchPrimitive.Root>

<style>
	:global([data-slot='switch-thumb'][data-animation='checked']) {
		animation: switch-thumb-stretch-checked 150ms ease-out;
		transform-origin: right;
	}

	:global([data-slot='switch-thumb'][data-animation='unchecked']) {
		animation: switch-thumb-stretch-unchecked 150ms ease-out;
		transform-origin: left;
	}

	@keyframes switch-thumb-stretch-checked {
		0%,
		100% {
			scale: 1 1;
		}

		50% {
			scale: 1.5 1;
		}
	}

	@keyframes switch-thumb-stretch-unchecked {
		0%,
		100% {
			scale: 1 1;
		}

		50% {
			scale: 1.5 1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		:global([data-slot='switch-thumb'][data-animation]) {
			animation: none;
		}
	}
</style>
