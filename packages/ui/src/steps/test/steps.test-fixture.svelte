<script lang="ts">
	import { Step, StepBody, StepHeader, StepNumber, Steps, StepTitle } from '../index';

	let { start, items = ['First', 'Second'] }: { start?: number; items?: string[] } = $props();
</script>

<Steps {start} class="custom-steps" aria-label="Instructions">
	{#each items as item (item)}
		<Step id={`${item.toLowerCase()}-step`} class="custom-step">
			<StepHeader class="custom-header">
				<StepNumber />
				<StepTitle id={item.toLowerCase()}>{item}</StepTitle>
			</StepHeader>
			<StepBody><p>{item} body</p></StepBody>
		</Step>
	{/each}
	<li>
		<StepHeader>
			<StepNumber class="custom-number" data-testid="custom-number" />
			<StepTitle id="custom" class="custom-title" data-testid="custom-title">Custom</StepTitle
			>
		</StepHeader>
		<StepBody class="custom-body" data-testid="custom-body">Custom body</StepBody>
	</li>
</Steps>
