<script lang="ts">
	import {
		createSharedValueContext,
		type SharedValueStorage
	} from '@repo/ui/shared-value-context.svelte';
	import { untrack } from 'svelte';

	import * as CodeGroup from '../';
	import * as CodeBlock from '../../code-block';

	type Props = {
		storage?: SharedValueStorage;
		showIndicator?: boolean;
		customIndicator?: boolean;
	};

	let { storage = false, showIndicator, customIndicator }: Props = $props();

	createSharedValueContext({
		id: 'code-group-test',
		initialValue: 'typescript',
		storage: untrack(() => storage)
	});
</script>

<CodeGroup.Root contextId="code-group-test">
	<CodeGroup.List aria-label="Code examples" {showIndicator}>
		{#if customIndicator}
			<CodeGroup.Indicator class="bg-primary" data-testid="custom-indicator" />
		{/if}
		<CodeGroup.Trigger value="typescript">TypeScript</CodeGroup.Trigger>
		<CodeGroup.Trigger value="javascript">JavaScript</CodeGroup.Trigger>
	</CodeGroup.List>
	<CodeGroup.Content value="typescript">
		<CodeBlock.Content aria-label="TypeScript example">
			<CodeBlock.Line code="const greeting: string = 'Hello';" />
		</CodeBlock.Content>
	</CodeGroup.Content>
	<CodeGroup.Content value="javascript">
		<CodeBlock.Content aria-label="JavaScript example">
			<CodeBlock.Line code="const greeting = 'Hello';" />
		</CodeBlock.Content>
	</CodeGroup.Content>
</CodeGroup.Root>
