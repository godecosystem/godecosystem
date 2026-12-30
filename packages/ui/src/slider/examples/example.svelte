<script lang="ts">
	import * as Slider from '@repo/ui/slider';
	let value = $state(0.35);
</script>

<div class="w-full max-w-sm">
	<Slider.Root bind:value aria-label="Volume">
		<Slider.Range><Slider.Progress /></Slider.Range>
		<Slider.Thumb />
	</Slider.Root>
</div>
