<script lang="ts">
	import { Toggle } from '@repo/ui/toggle';

	let pressed = $state(false);
</script>

<Toggle bind:pressed size="default">
	{#snippet children({ pressed })}
		{pressed ? 'Bold on' : 'Bold off'}
	{/snippet}
</Toggle>
<p data-testid="pressed">{pressed ? 'on' : 'off'}</p>
