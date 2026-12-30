<script lang="ts">
	import * as Tree from '../';

	let {
		animate = true,
		animationClass,
		onOpenChangeComplete
	}: {
		animate?: boolean;
		animationClass?: string;
		onOpenChangeComplete?: (open: boolean) => void;
	} = $props();

	let selected = $state<string[]>([]);
	let expanded = $state<Tree.TreeExpandedState>({ src: true, components: false });
</script>

<Tree.Root aria-label="Project files" selection="multiple" bind:selected bind:expanded>
	<Tree.Group id="src" open {onOpenChangeComplete}>
		<Tree.GroupTrigger aria-label="src">
			<span>src</span>
		</Tree.GroupTrigger>
		<Tree.GroupContent {animate} {animationClass}>
			<Tree.Border />
			<Tree.Group id="components">
				<Tree.GroupTrigger aria-label="components">
					<span>components</span>
				</Tree.GroupTrigger>
				<Tree.GroupContent>
					<Tree.Item value="button">
						<Tree.Button>button.svelte</Tree.Button>
					</Tree.Item>
				</Tree.GroupContent>
			</Tree.Group>
			<Tree.Item value="app">
				<Tree.Button>app.ts</Tree.Button>
			</Tree.Item>
		</Tree.GroupContent>
	</Tree.Group>
	<Tree.Item value="readme" disabled>
		<Tree.Button>README.md</Tree.Button>
	</Tree.Item>
</Tree.Root>

<output aria-label="Selected files">{selected.join(',')}</output>
<output aria-label="Expanded folders">{JSON.stringify(expanded)}</output>
