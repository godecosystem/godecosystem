<script lang="ts" module>
	import { tv, type VariantProps } from 'tailwind-variants';

	export const buttonGroupVariants = tv({
		base: "isolate flex w-fit items-stretch *:focus-visible:z-2 has-[>[data-slot=button-group]]:gap-2 *:data-[slot=select-trigger]:not-[[class*='w-']]:w-fit has-[select[aria-hidden=true]:last-child]:*:data-[slot=select-trigger]:last-of-type:rounded-r-md *:data-[state=open]:z-1 *:[input]:flex-1",
		variants: {
			orientation: {
				horizontal:
					'*:data-slot:rounded-r-none *:data-slot:not-has-[~[data-slot]]:rounded-r-md! *:data-slot:[&~[data-slot]]:-ml-px *:data-slot:[&~[data-slot]]:rounded-l-none',
				vertical:
					'flex-col *:data-slot:rounded-b-none *:data-slot:not-has-[~[data-slot]]:rounded-b-md! *:data-slot:[&~[data-slot]]:-mt-px *:data-slot:[&~[data-slot]]:rounded-t-none'
			}
		},
		defaultVariants: {
			orientation: 'horizontal'
		}
	});

	export type ButtonGroupOrientation = VariantProps<typeof buttonGroupVariants>['orientation'];
</script>

<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import type { ButtonSize, ButtonVariant } from '../button';
	import { setButtonGroupContext } from './button-group-context';

	let {
		ref = $bindable(null),
		class: className,
		children,
		orientation = 'horizontal',
		variant = 'outline',
		size = 'default',
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> & {
		orientation?: ButtonGroupOrientation;
		variant?: ButtonVariant;
		size?: ButtonSize;
	} = $props();

	setButtonGroupContext({
		get variant() {
			return variant;
		},
		get size() {
			return size;
		}
	});
</script>

<div
	bind:this={ref}
	role="group"
	data-slot="button-group"
	data-orientation={orientation}
	class={cn(buttonGroupVariants({ orientation }), className)}
	{...restProps}
>
	{@render children?.()}
</div>
