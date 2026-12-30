<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { Button } from '../button';
	import { View } from './';

	const { Story } = defineMeta({ title: 'UI/View' });
</script>

<script lang="ts">
	let visibility = $state('Waiting for observation');
	let lastEvent = $state('None');
</script>

<Story name="Entry and exit">
	{#snippet template()}
		<div class="h-[150vh] p-8">
			<p>Scroll down to the button, then past it.</p>
		</div>
		<View beforeView="opacity-0" afterView="opacity-0" threshold={0.5}>
			{#snippet child({ props })}
				<Button {...props}>Learn more</Button>
			{/snippet}
		</View>
		<div class="h-[150vh]"></div>
	{/snippet}
</Story>

<Story name="Once">
	{#snippet template()}
		<div class="h-[120vh] p-8">Scroll down to reveal the button.</div>
		<View beforeView="opacity-0" margin={{ bottom: '-10%' }} once>
			{#snippet child({ props })}
				<Button {...props}>Reveal once</Button>
			{/snippet}
		</View>
		<div class="h-[50vh]"></div>
	{/snippet}
</Story>

<Story name="Default div">
	{#snippet template()}
		<div class="h-[120vh] p-8">Scroll down to reveal the content.</div>
		<View beforeView="opacity-0" class="p-8 transition-opacity">Default div content</View>
		<div class="h-[50vh]"></div>
	{/snippet}
</Story>

<Story name="Visibility callbacks">
	{#snippet template()}
		<div class="fixed top-4 right-4 z-10 rounded bg-white p-4 text-black shadow">
			<p>Visibility: {visibility}</p>
			<p>Last event: {lastEvent}</p>
		</div>
		<div class="h-[120vh] p-8">Scroll down to observe the content.</div>
		<View
			onViewChange={(inView) => (visibility = inView ? 'In view' : 'Out of view')}
			onInView={() => (lastEvent = 'Entered view')}
			onOutView={() => (lastEvent = 'Left view')}
			class="p-8"
		>
			Tracked content
		</View>
		<div class="h-[100vh]"></div>
	{/snippet}
</Story>
