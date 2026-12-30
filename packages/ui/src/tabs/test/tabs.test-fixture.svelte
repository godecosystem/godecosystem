<script lang="ts">
	import * as Tabs from '../';

	type Props = { showIndicator?: boolean };

	let { showIndicator }: Props = $props();
	let value = $state('blocks');
</script>

<Tabs.Root bind:value>
	<Tabs.List aria-label="Editor options" {showIndicator}>
		<Tabs.Trigger value="blocks">Blocks</Tabs.Trigger>
		<Tabs.Trigger value="properties">Properties</Tabs.Trigger>
		<Tabs.Trigger value="page" disabled>Page</Tabs.Trigger>
	</Tabs.List>
	<Tabs.Content value="blocks">Block palette</Tabs.Content>
	<Tabs.Content value="properties">Block properties</Tabs.Content>
	<Tabs.Content value="page">Page settings</Tabs.Content>
	<output aria-label="Selected tab">{value}</output>
</Tabs.Root>
