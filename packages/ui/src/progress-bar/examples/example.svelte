<script lang="ts">
	import * as ProgressBar from '@repo/ui/progress-bar';
</script>

<div class="w-full max-w-sm">
	<ProgressBar.Root value={35} maxValue={100} aria-label="Upload progress">
		<ProgressBar.Progress />
	</ProgressBar.Root>
</div>
