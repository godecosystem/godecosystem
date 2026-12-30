<script lang="ts">
	import * as InputGroup from '@repo/ui/input-group';

	let website = $state('');
</script>

<InputGroup.Root>
	<InputGroup.Addon><InputGroup.Text>https://</InputGroup.Text></InputGroup.Addon>
	<InputGroup.Input aria-label="Website" bind:value={website} />
	<InputGroup.Addon align="inline-end"
		><InputGroup.Button>Check</InputGroup.Button></InputGroup.Addon
	>
</InputGroup.Root>
