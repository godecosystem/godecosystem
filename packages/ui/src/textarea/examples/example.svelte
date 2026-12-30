<script lang="ts">
	import { Label } from '@repo/ui/label';
	import { Textarea } from '@repo/ui/textarea';

	let summary = $state('');
</script>

<div class="grid w-full max-w-sm gap-2">
	<Label for="summary">Summary</Label>
	<Textarea id="summary" bind:value={summary} />
</div>
