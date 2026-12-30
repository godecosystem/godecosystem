<script lang="ts">
	import { InputNumber } from '@repo/ui/input';

	let value = $state<number | undefined>(1);
	let events = $state(0);
	let changes = $state(0);
</script>

<InputNumber
	aria-label="Amount"
	bind:value
	min={0}
	max={2}
	step={0.5}
	oninput={() => (events += 1)}
	onchange={() => (changes += 1)}
/>
<output data-testid="number-value">{value}</output>
<output data-testid="number-events">{events}</output>
<output data-testid="number-changes">{changes}</output>
