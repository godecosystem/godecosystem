<script module lang="ts">
	import { defineMeta, type StoryContext } from '@storybook/svelte-vite';
	import type { ComponentProps, Snippet } from 'svelte';

	import { Root } from './';
	import * as Tabs from './';

	type StoryArgs = ComponentProps<typeof Root> & {
		showIndicator?: ComponentProps<typeof Tabs.List>['showIndicator'];
	};

	const { Story } = defineMeta<Snippet<[StoryArgs, StoryContext<StoryArgs>]>, typeof Root>({
		title: 'UI/Tabs',
		component: Root,
		tags: ['autodocs'],
		args: { showIndicator: false },
		argTypes: { showIndicator: { control: 'boolean', description: 'Passed to Tabs.List' } }
	});
</script>

<Story name="default" args={{ value: 'tab1', showIndicator: true }}>
	{#snippet template({ showIndicator, ...rootArgs })}
		<Tabs.Root {...rootArgs}>
			<Tabs.List {showIndicator}>
				{#each Array.from({ length: 5 }, (_, i) => i) as i (i)}
					<Tabs.Trigger value={`tab${i + 1}`}>
						{`Tab ${i + 1}`}
					</Tabs.Trigger>
				{/each}
			</Tabs.List>
			{#each Array.from({ length: 5 }, (_, i) => i) as i (i)}
				<Tabs.Content value={`tab${i + 1}`} class="bg-card rounded border p-2">
					{`Content ${i + 1}`}
				</Tabs.Content>
			{/each}
		</Tabs.Root>
	{/snippet}
</Story>

<Story name="Without indicator" args={{ value: 'tab1' }}>
	{#snippet template({ showIndicator, ...rootArgs })}
		<Tabs.Root {...rootArgs}>
			<Tabs.List {showIndicator}>
				{#each Array.from({ length: 5 }, (_, i) => i) as i (i)}
					<Tabs.Trigger value={`tab${i + 1}`}>
						{`Tab ${i + 1}`}
					</Tabs.Trigger>
				{/each}
			</Tabs.List>
			{#each Array.from({ length: 5 }, (_, i) => i) as i (i)}
				<Tabs.Content value={`tab${i + 1}`} class="bg-card rounded border p-2">
					{`Content ${i + 1}`}
				</Tabs.Content>
			{/each}
		</Tabs.Root>
	{/snippet}
</Story>

<Story name="Triangle indicator" args={{ value: 'tab1', showIndicator: true }}>
	{#snippet template({ showIndicator, ...rootArgs })}
		<Tabs.Root {...rootArgs}>
			<Tabs.List>
				{#if showIndicator}
					<Tabs.Indicator
						class="bg-primary left-[anchor(center)] h-[calc(0.5rem*sin(60deg))] w-3 -translate-x-1/2 -translate-y-full rounded-none border-0 shadow-none [clip-path:polygon(0_0,100%_0,50%_100%)]"
					/>
				{/if}
				{#each Array.from({ length: 5 }, (_, i) => i) as i (i)}
					<Tabs.Trigger value={`tab${i + 1}`}>
						{`Tab ${i + 1}`}
					</Tabs.Trigger>
				{/each}
			</Tabs.List>
			{#each Array.from({ length: 5 }, (_, i) => i) as i (i)}
				<Tabs.Content value={`tab${i + 1}`} class="bg-card rounded border p-2">
					{`Content ${i + 1}`}
				</Tabs.Content>
			{/each}
		</Tabs.Root>
	{/snippet}
</Story>
