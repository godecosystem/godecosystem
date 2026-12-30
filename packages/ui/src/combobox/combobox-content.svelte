<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import { Root as CommandRoot } from '../command';
	import { Content as PopoverContent } from '../popover';

	type Props = Omit<ComponentProps<typeof PopoverContent>, 'child'> & {
		commandProps?: Omit<
			ComponentProps<typeof CommandRoot>,
			'children' | 'child' | 'value' | 'onValueChange' | 'api' | 'ref'
		>;
	};

	let {
		ref = $bindable(null),
		children,
		commandProps,
		'data-slot': dataSlot = 'combobox-content',
		...restProps
	}: Props = $props();
</script>

<PopoverContent bind:ref data-slot={dataSlot} {...restProps}>
	<CommandRoot class="rounded-none border-none p-0 shadow-none" {...commandProps}>
		{@render children?.()}
	</CommandRoot>
</PopoverContent>
