<script lang="ts">
	import { Step, StepBody, StepHeader, StepNumber, StepTitle } from '@repo/ui/steps';

	import type { MarkdownComponentProps } from './types.js';

	let { node, children }: MarkdownComponentProps = $props();
</script>

<Step>
	<StepHeader>
		<StepNumber />
		<StepTitle>{node.properties.dataStepTitle}</StepTitle>
	</StepHeader>
	<StepBody>{@render children?.()}</StepBody>
</Step>
