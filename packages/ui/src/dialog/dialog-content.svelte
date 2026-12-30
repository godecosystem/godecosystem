<script module lang="ts">
	import { tv, type VariantProps } from 'tailwind-variants';

	export const dialogContentVariants = tv({
		base: [
			'bg-background fixed z-40 flex scrollbar-thin flex-col overflow-auto',
			'data-[state=open]:animate-in data-[state=open]:fade-in',
			'data-[state=closed]:animate-out data-[state=closed]:fade-out'
		],
		variants: {
			size: {
				sm: 'w-sm',
				default: 'w-xl',
				lg: 'w-3xl',
				full: 'inset-0'
			}
		},
		compoundVariants: [
			{
				size: ['sm', 'default', 'lg'],
				class: [
					'top-1/2 left-1/2 -translate-1/2 rounded-md border shadow-lg',
					'max-h-[min(32rem,calc(100%-2rem))] max-w-[calc(100%-2rem)]',
					'data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95',
					'transition-[max-width,max-height,left,top,height,width] [interpolate-size:allow-keywords]'
				]
			}
		],
		defaultVariants: { size: 'default' }
	});

	export type DialogContentSize = VariantProps<typeof dialogContentVariants>['size'];
</script>

<script lang="ts">
	import { Dialog as DialogPrimitive, type WithoutChildrenOrChild } from 'bits-ui';
	import type { Snippet } from 'svelte';

	import { cn } from '..';
	import * as Dialog from './';

	type Props = WithoutChildrenOrChild<DialogPrimitive.ContentProps> & {
		portalProps?: DialogPrimitive.PortalProps;
		children: Snippet;
		hideClose?: boolean;
		size?: DialogContentSize;
	};

	let {
		ref = $bindable(null),
		class: className,
		portalProps,
		children,
		hideClose = false,
		size = 'default',
		...restProps
	}: Props = $props();
</script>

<Dialog.Portal {...portalProps}>
	<Dialog.Overlay />
	<DialogPrimitive.Content
		bind:ref
		data-slot="dialog-content"
		class={cn(dialogContentVariants({ size }), className)}
		{...restProps}
	>
		{@render children?.()}
		{#if !hideClose}
			<Dialog.X class="absolute top-1 right-1" />
		{/if}
	</DialogPrimitive.Content>
</Dialog.Portal>
