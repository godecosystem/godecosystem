<script lang="ts">
	import * as ToggleGroup from '../index';

	let single = $state('left');
	let multiple = $state<string[]>([]);
</script>

<ToggleGroup.Root type="single" bind:value={single} aria-label="Alignment">
	<ToggleGroup.Item value="left">Left</ToggleGroup.Item>
	<ToggleGroup.Item value="center">Center</ToggleGroup.Item>
</ToggleGroup.Root>
<output data-testid="alignment">{single}</output>

<ToggleGroup.Root type="multiple" bind:value={multiple} aria-label="Emphasis" size="sm">
	<ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
	<ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
</ToggleGroup.Root>
<output data-testid="emphasis">{multiple.join(',')}</output>

<ToggleGroup.Root type="multiple" aria-label="Unavailable" disabled>
	<ToggleGroup.Item value="unavailable">Unavailable action</ToggleGroup.Item>
</ToggleGroup.Root>

<ToggleGroup.Root type="multiple" aria-label="Mixed selection">
	<ToggleGroup.Item value="mixed" aria-pressed="mixed">Mixed bold</ToggleGroup.Item>
</ToggleGroup.Root>
