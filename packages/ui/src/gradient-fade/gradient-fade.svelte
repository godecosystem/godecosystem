<script module lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { tv, type VariantProps } from "tailwind-variants";

	export const gradientFadeVariants = tv({
		base: "from-background pointer-events-none sticky z-30 h-6",
		variants: {
			direction: {
				top: "bottom-0 bg-linear-to-t",
				"top-right": "bottom-0 left-0 bg-linear-to-tr",
				right: "left-0 bg-linear-to-r",
				"bottom-right": "top-0 left-0 bg-linear-to-br",
				bottom: "top-0 bg-linear-to-b",
				"bottom-left": "top-0 right-0 bg-linear-to-bl",
				left: "right-0 bg-linear-to-l",
				"top-left": "right-0 bottom-0 bg-linear-to-tl",
			},
		},
		defaultVariants: { direction: "top" },
	});

	export type GradientFadeDirection = NonNullable<
		VariantProps<typeof gradientFadeVariants>["direction"]
	>;
	export type GradientFadeProps = Omit<
		HTMLAttributes<HTMLDivElement>,
		"children"
	> & {
		direction?: GradientFadeDirection;
	};
</script>

<script lang="ts">
	import { cn } from "..";

	let {
		direction,
		class: className,
		...restProps
	}: GradientFadeProps = $props();
</script>

<div
	{...restProps}
	data-slot="gradient-fade"
	aria-hidden="true"
	class={cn(gradientFadeVariants({ direction }), className)}
></div>
