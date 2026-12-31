<script lang="ts">
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import { Button } from '@repo/ui/button';
	import * as Sidebar from '@repo/ui/sidebar';
	import * as Tree from '@repo/ui/tree';
	import { onMount } from 'svelte';

	import { exportUrl, findScene, type SceneNode } from './godot-export.js';
	import GodotScript from './godot-script.svelte';

	type Props = {
		scene: string;
	};

	let { scene }: Props = $props();

	let root = $state.raw<SceneNode>();
	let error = $state('');
	let selected = $state<string>();

	onMount(() => {
		findScene(scene).then(
			({ tree }) => (root = tree),
			(reason: unknown) => (error = reason instanceof Error ? reason.message : String(reason))
		);
	});

	const iconUrl = (name: string) => exportUrl(`icons/${name}.svg`).pathname;
</script>

{#snippet label(node: SceneNode)}
	<!-- Godot's icon colors are made for dark backgrounds. -->
	<img src={iconUrl(node.icon)} alt="" class="size-4 brightness-75 dark:brightness-100" />
	<span class="whitespace-nowrap" title={node.type}>{node.name}</span>
	{#if node.script}
		{@const script = node.script}
		{@const action = `View ${script.split('/').pop()}`}
		<Tree.Control>
			{#snippet child({ props })}
				<Button
					{...props}
					variant="ghost"
					size="icon-xs"
					class="aria-pressed:bg-accent aria-pressed:text-accent-foreground -my-1 ml-auto"
					aria-label={action}
					aria-pressed={selected === script}
					title={action}
					onclick={() => (selected = script)}
				>
					<!-- A mask lets the gray script icon follow the theme's text color. -->
					<span
						aria-hidden="true"
						class="size-4 bg-current"
						style:mask="url({iconUrl('Script')}) center / contain no-repeat"
					></span>
				</Button>
			{/snippet}
		</Tree.Control>
	{/if}
{/snippet}

{#snippet branch(node: SceneNode, path: string)}
	{#if node.children.length}
		<Tree.Group id={path} open>
			<Tree.GroupTrigger aria-label={node.name}>
				<!-- Rows are divs because a button cannot contain the script button. -->
				{#snippet child({ props })}
					<div {...props}>
						<ChevronRightIcon
							class="transition-transform group-data-[state=open]/tree-trigger:rotate-90"
						/>
						{@render label(node)}
					</div>
				{/snippet}
			</Tree.GroupTrigger>
			<Tree.GroupContent>
				<Tree.Border />
				{#each node.children as child (child.name)}
					{@render branch(child, `${path}/${child.name}`)}
				{/each}
			</Tree.GroupContent>
		</Tree.Group>
	{:else}
		<Tree.Item>
			<Tree.Button aria-label={node.name}>
				{#snippet child({ props })}
					<div {...props}>
						{@render label(node)}
					</div>
				{/snippet}
			</Tree.Button>
		</Tree.Item>
	{/if}
{/snippet}

<div class="@container flex min-h-0 flex-1 flex-col border-t">
	<div class="flex min-h-0 flex-1 flex-col @2xl:flex-row">
		<Sidebar.Provider collapsible={false} keyboardShortcuts={false}>
			<Sidebar.Root
				class="max-h-[min(16rem,50%)] w-full data-[side=left]:border-r-0 data-[side=left]:border-b @2xl:h-full @2xl:max-h-full @2xl:w-64 @2xl:data-[side=left]:border-r @2xl:data-[side=left]:border-b-0"
			>
				<Sidebar.Scroller class="overflow-x-auto">
					<Sidebar.Container class="w-max min-w-full">
						<Sidebar.Content class="px-2 py-2">
							{#if root}
								<Tree.Root
									aria-label="Scene tree"
									class="text-sm [--tree-indent:0.75rem]"
								>
									{@render branch(root, root.name)}
								</Tree.Root>
							{:else}
								<p role="status" class="text-muted-foreground p-2 text-sm">
									{error || 'Loading scene tree…'}
								</p>
							{/if}
						</Sidebar.Content>
					</Sidebar.Container>
				</Sidebar.Scroller>
			</Sidebar.Root>
		</Sidebar.Provider>
		<div class="flex min-h-0 min-w-0 flex-1 flex-col">
			{#if selected}
				<GodotScript script={selected} />
			{:else}
				<p class="text-muted-foreground m-auto p-6 text-center text-sm">
					Select a script icon to view its code.
				</p>
			{/if}
		</div>
	</div>
</div>
