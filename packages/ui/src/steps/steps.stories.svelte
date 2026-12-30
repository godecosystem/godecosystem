<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { Step, StepBody, StepHeader, StepNumber, Steps, StepTitle } from './';

	const { Story } = defineMeta({
		title: 'UI/Steps',
		component: Steps,
		tags: ['autodocs']
	});
</script>

<Story name="Default">
	<Step>
		<StepHeader>
			<StepNumber />
			<StepTitle id="install">Install</StepTitle>
		</StepHeader>
		<StepBody><p>Install the dependencies.</p></StepBody>
	</Step>
	<Step>
		<StepHeader>
			<StepNumber />
			<StepTitle>Run</StepTitle>
		</StepHeader>
		<StepBody><p>Start the application.</p></StepBody>
	</Step>
	<Step>
		<StepHeader>
			<StepNumber />
			<StepTitle>Open</StepTitle>
		</StepHeader>
		<StepBody><p>Visit the application in your browser.</p></StepBody>
	</Step>
</Story>

<Story name="Custom start" args={{ start: 4 }}>
	<Step>
		<StepHeader>
			<StepNumber />
			<StepTitle>Configure</StepTitle>
		</StepHeader>
		<StepBody><p>Set the required options.</p></StepBody>
	</Step>
	<Step>
		<StepHeader>
			<StepNumber />
			<StepTitle>Deploy</StepTitle>
		</StepHeader>
		<StepBody><p>Deploy the application.</p></StepBody>
	</Step>
</Story>

<Story name="Custom composition">
	<li>
		<StepHeader>
			<StepNumber class="bg-primary text-primary-foreground" />
			<StepTitle id="custom-step" class="text-primary">Review</StepTitle>
		</StepHeader>
		<StepBody class="text-muted-foreground"><p>Review the result.</p></StepBody>
	</li>
</Story>
