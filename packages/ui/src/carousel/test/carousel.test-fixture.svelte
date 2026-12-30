<script lang="ts">
	import * as Carousel from '../index';

	let context = $state<Carousel.EmblaContext>();
</script>

<Carousel.Root aria-label="Projects" orientation="vertical" setCtx={(value) => (context = value)}>
	<Carousel.Previous />
	<Carousel.Viewport>
		<Carousel.Content>
			<Carousel.Item aria-label="1 of 2">One</Carousel.Item>
			<Carousel.Item aria-label="2 of 2">Two</Carousel.Item>
		</Carousel.Content>
	</Carousel.Viewport>
	<Carousel.Next />
</Carousel.Root>
<p data-testid="selection">{context?.selectedIndex ?? 0}</p>
