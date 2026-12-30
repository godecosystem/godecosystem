<script lang="ts">
	import * as ProgressBar from '@repo/ui/progress-bar';

	let value = $state(25);
</script>

<button onclick={() => (value = 150)}>Complete</button>
<ProgressBar.Root {value} maxValue={100} aria-label="Progress">
	<ProgressBar.Progress />
</ProgressBar.Root>
