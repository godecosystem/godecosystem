<script lang="ts">
	import * as InputGroup from '@repo/ui/input-group';

	let text = $state('');
	let actions = $state(0);
</script>

<InputGroup.Root>
	<InputGroup.Addon><InputGroup.Text>Prefix</InputGroup.Text></InputGroup.Addon>
	<InputGroup.Input aria-label="Website" bind:value={text} />
	<InputGroup.Addon align="inline-end">
		<InputGroup.Button onclick={() => (actions += 1)}>Check</InputGroup.Button>
	</InputGroup.Addon>
</InputGroup.Root>
<output data-testid="value">{text}</output>
<output data-testid="actions">{actions}</output>

<InputGroup.Root>
	<InputGroup.Addon align="block-start"><InputGroup.Text>Notes</InputGroup.Text></InputGroup.Addon
	>
	<InputGroup.Textarea aria-label="Notes" />
</InputGroup.Root>
