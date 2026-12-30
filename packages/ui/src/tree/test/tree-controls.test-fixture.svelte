<script lang="ts">
	import * as Tree from '../';

	let { onControl }: { onControl: (name: string) => void } = $props();
	let opened = $state<string[]>([]);
</script>

{#snippet controls(name: string)}
	<Tree.Control>
		{#snippet child({ props })}
			<button {...props} type="button" onclick={() => onControl(`include ${name}`)}
				>Include {name}</button
			>
		{/snippet}
	</Tree.Control>
	<Tree.Control>
		{#snippet child({ props })}
			<button {...props} type="button" onclick={() => onControl(`open ${name}`)}
				>Open {name}</button
			>
		{/snippet}
	</Tree.Control>
{/snippet}

<Tree.Root aria-label="Content">
	<Tree.Group id="jobs" open>
		<Tree.GroupTrigger aria-label="Jobs">
			{#snippet child({ props })}
				<div {...props}>
					{@render controls('jobs')}
					<span>Jobs</span>
				</div>
			{/snippet}
		</Tree.GroupTrigger>
		<Tree.GroupContent>
			<Tree.Item>
				<Tree.Button aria-label="Engineer" onclick={() => opened.push('engineer')}>
					{#snippet child({ props })}
						<div {...props}>
							{@render controls('engineer')}
							<span>Engineer</span>
						</div>
					{/snippet}
				</Tree.Button>
			</Tree.Item>
			<Tree.Item>
				<Tree.Button aria-label="Designer">Designer</Tree.Button>
			</Tree.Item>
		</Tree.GroupContent>
	</Tree.Group>
	<Tree.Group id="projects">
		<Tree.GroupTrigger aria-label="Projects">
			{#snippet child({ props })}
				<div {...props}>
					{@render controls('projects')}
					<span>Projects</span>
				</div>
			{/snippet}
		</Tree.GroupTrigger>
		<Tree.GroupContent>
			<Tree.Item><Tree.Button>Pathway</Tree.Button></Tree.Item>
		</Tree.GroupContent>
	</Tree.Group>
</Tree.Root>

<output aria-label="Opened rows">{opened.join(',')}</output>
