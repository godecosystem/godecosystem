<script lang="ts">
	import * as Steps from '@repo/ui/steps';

	const steps = [
		{ title: 'Install', description: 'Install the dependencies.' },
		{ title: 'Run', description: 'Start the application.' }
	];
</script>

<Steps.Root>
	{#each steps as step (step.title)}
		<Steps.Item>
			<Steps.Header>
				<Steps.Number />
				<Steps.Title>{step.title}</Steps.Title>
			</Steps.Header>
			<Steps.Body>
				<p>{step.description}</p>
			</Steps.Body>
		</Steps.Item>
	{/each}
</Steps.Root>
