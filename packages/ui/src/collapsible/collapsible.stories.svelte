<script module lang="ts">
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { defineMeta } from '@storybook/svelte-vite';

	import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './';

	const { Story } = defineMeta({
		title: 'UI/Collapsible',
		component: Collapsible,
		tags: ['autodocs']
	});
</script>

<Story name="default" args={{ class: 'border rounded-md shadow' }}>
	<CollapsibleTrigger class="group flex w-full items-center justify-between px-4 py-2">
		Toggle
		<ChevronRight
			class="size-4 shrink-0 transition-[rotate] group-data-[state=open]:rotate-90"
		/>
	</CollapsibleTrigger>
	<CollapsibleContent>
		<p class="border-t px-4 py-2">This content can be collapsed.</p>
	</CollapsibleContent>
</Story>

<Story name="Force Mounted">
	<CollapsibleTrigger>Toggle</CollapsibleTrigger>
	<CollapsibleContent forceMount hiddenUntilFound={false} animationClass="">
		{#snippet child({ props, open })}
			<div {...props} hidden={!open}>This content stays mounted while closed.</div>
		{/snippet}
	</CollapsibleContent>
</Story>
