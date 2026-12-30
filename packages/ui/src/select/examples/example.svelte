<script lang="ts">
	import * as Select from '@repo/ui/select';

	let value = $state('');
</script>

<Select.Root type="single" bind:value>
	<Select.Trigger aria-label="Choose a fruit"
		><Select.Value placeholder="Choose a fruit" /></Select.Trigger
	>
	<Select.Content>
		<Select.Item value="apple" label="Apple" />
		<Select.Item value="pear" label="Pear" />
	</Select.Content>
</Select.Root>
