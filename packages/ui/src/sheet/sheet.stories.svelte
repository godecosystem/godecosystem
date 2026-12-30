<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Dialog } from 'bits-ui';

	import { Button } from '../button';
	import { Sheet, SheetClose, SheetContent, SheetTrigger } from './';
	import type { Side } from './sheet-content.svelte';

	const { Story } = defineMeta({
		title: 'UI/Sheet',
		component: Sheet,
		tags: ['autodocs']
	});
</script>

{#snippet panel(side: Side)}
	<SheetTrigger>
		{#snippet child({ props })}
			<Button {...props} variant="outline">Open sheet</Button>
		{/snippet}
	</SheetTrigger>
	<SheetContent {side} class="gap-4 p-6">
		<div class="flex items-center justify-between">
			<Dialog.Title class="text-lg font-semibold">Account settings</Dialog.Title>
			<SheetClose />
		</div>

		<Dialog.Description class="text-muted-foreground text-sm">
			Manage your account preferences.
		</Dialog.Description>
	</SheetContent>
{/snippet}

<Story name="Right">{@render panel('right')}</Story>
<Story name="Left">{@render panel('left')}</Story>
<Story name="Top">{@render panel('top')}</Story>
<Story name="Bottom">{@render panel('bottom')}</Story>
