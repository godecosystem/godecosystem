<script lang="ts">
	import * as Carousel from '@repo/ui/carousel';
</script>

<div class="w-full max-w-sm">
	<Carousel.Root aria-label="Featured projects">
		<Carousel.Viewport>
			<Carousel.Content>
				{#each ['One', 'Two', 'Three'] as title, index (title)}
					<Carousel.Item aria-label={`${index + 1} of 3`}>
						<div class="bg-card rounded-lg border p-8">{title}</div>
					</Carousel.Item>
				{/each}
			</Carousel.Content>
		</Carousel.Viewport>
		<div class="mt-4 flex justify-center gap-2">
			<Carousel.Previous />
			<Carousel.Next />
		</div>
	</Carousel.Root>
</div>
