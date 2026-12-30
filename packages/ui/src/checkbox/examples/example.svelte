<script lang="ts">
	import { Checkbox } from '@repo/ui/checkbox';
	import { Label } from '@repo/ui/label';

	let accepted = $state(false);
</script>

<div class="flex items-center gap-2">
	<Checkbox id="terms" bind:checked={accepted} />
	<Label for="terms">Accept the terms</Label>
</div>
