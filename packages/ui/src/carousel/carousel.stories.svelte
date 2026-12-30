<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { Button } from '../button';
	import * as Carousel from './';
	import { Root } from './';
	import type { EmblaContext } from './';

	const slides = ['Design', 'Build', 'Compose', 'Explore', 'Ship'];
	let context = $state<EmblaContext>();

	const { Story } = defineMeta({
		title: 'UI/Carousel',
		component: Root,
		tags: ['autodocs'],
		argTypes: {
			orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
			setCtx: { control: false },
			plugins: { control: false }
		},
		parameters: {
			docs: {
				description: {
					component:
						'Composable Embla carousel with viewport-owned initialization and shared outline icon buttons. Focus either navigation button and use Left/Right to move between slides.'
				}
			}
		}
	});
</script>

<script lang="ts">
	let mainCarousel = $state<EmblaContext>();
	let thumbnailCarousel = $state<EmblaContext>();

	$effect(() => {
		const thumbnailApi = thumbnailCarousel?.api;
		const selectedIndex = mainCarousel?.selectedIndex;
		if (thumbnailApi && selectedIndex !== undefined) {
			thumbnailApi.scrollTo(selectedIndex);
		}
	});
</script>

{#snippet projectPreview(slide: string, index: number)}
	<svg
		viewBox="0 0 640 360"
		aria-hidden="true"
		class="bg-muted text-primary aspect-video w-full rounded-md"
	>
		<circle cx={120 + index * 80} cy="100" r="140" fill="currentColor" opacity="0.12" />
		<path
			d={`M 0 300 L ${160 + index * 40} 120 L 400 300 L 640 160 L 640 360 L 0 360 Z`}
			fill="currentColor"
			opacity="0.2"
		/>
		<text x="40" y="220" fill="currentColor" font-size="64" font-weight="700">
			{slide}
		</text>
		<text x="40" y="280" fill="currentColor" font-size="24">
			Project {index + 1}
		</text>
	</svg>
{/snippet}

<Story
	name="Horizontal"
	args={{ class: 'flex w-full items-center gap-4', 'aria-label': 'Project stages' }}
>
	<Carousel.Previous />
	<Carousel.Viewport>
		<Carousel.Content>
			{#each slides as slide, index (slide)}
				<Carousel.Item aria-label={`${index + 1} of ${slides.length}`}>
					<div
						class="bg-card flex h-48 items-center justify-center rounded-lg border p-8"
					>
						<span class="text-2xl font-semibold">{slide}</span>
					</div>
				</Carousel.Item>
			{/each}
		</Carousel.Content>
	</Carousel.Viewport>
	<Carousel.Next />
</Story>

<Story
	name="Thumbnails"
	args={{ class: 'flex w-full items-center gap-4', options: { align: 'start' } }}
>
	{#snippet template(args)}
		<div class="w-full max-w-3xl space-y-4">
			<Carousel.Root
				{...args}
				orientation="horizontal"
				options={{ ...args.options, slidesToScroll: 1 }}
				aria-label="Project gallery"
				setCtx={(value) => (mainCarousel = value)}
			>
				<Carousel.Previous />
				<Carousel.Viewport class="mask-none p-0">
					<Carousel.Content>
						{#each slides as slide, index (slide)}
							<Carousel.Item
								aria-label={`${slide}, ${index + 1} of ${slides.length}`}
							>
								<div class="bg-card rounded-md border p-1 shadow">
									{@render projectPreview(slide, index)}
								</div>
							</Carousel.Item>
						{/each}
					</Carousel.Content>
				</Carousel.Viewport>
				<Carousel.Next />
			</Carousel.Root>

			<Carousel.Root
				class="flex items-center gap-4"
				options={{ align: 'start', containScroll: 'keepSnaps', dragFree: true }}
				aria-label="Project thumbnails"
				setCtx={(value) => (thumbnailCarousel = value)}
			>
				<Carousel.Previous aria-label="Previous thumbnails" />
				<Carousel.Viewport class="mask-none p-0">
					<Carousel.Content>
						{#each slides as slide, index (slide)}
							<Carousel.Item
								class="basis-1/2 sm:basis-1/3"
								aria-label={`${slide} thumbnail, ${index + 1} of ${slides.length}`}
							>
								<Button
									variant="outline"
									class="aria-pressed:border-primary aria-pressed:bg-primary/10 h-auto w-full p-1 opacity-50 aria-pressed:opacity-100 [&_svg]:h-auto [&_svg]:w-full"
									aria-label={`Show ${slide} slide`}
									aria-pressed={mainCarousel?.selectedIndex === index}
									disabled={!mainCarousel?.ready}
									onclick={() => mainCarousel?.api?.scrollTo(index)}
								>
									{@render projectPreview(slide, index)}
								</Button>
							</Carousel.Item>
						{/each}
					</Carousel.Content>
				</Carousel.Viewport>
				<Carousel.Next aria-label="Next thumbnails" />
			</Carousel.Root>

			<p class="text-muted-foreground text-center text-sm" aria-live="polite">
				Project {(mainCarousel?.selectedIndex ?? 0) + 1} of {slides.length}:
				{slides[mainCarousel?.selectedIndex ?? 0]}
			</p>
		</div>
	{/snippet}
</Story>

<Story
	name="Responsive multiple items"
	args={{
		class: 'flex w-full items-center gap-4',
		'aria-label': 'Project stages, multiple visible',
		options: { align: 'start' }
	}}
>
	<Carousel.Previous />
	<Carousel.Viewport class="mask-none p-0">
		<Carousel.Content>
			{#each slides as slide, index (slide)}
				<Carousel.Item
					class="sm:basis-1/2 lg:basis-1/3"
					aria-label={`${index + 1} of ${slides.length}`}
				>
					<div
						class="bg-card flex h-48 items-center justify-center rounded-lg border p-6"
					>
						<span class="text-xl font-semibold">{slide}</span>
					</div>
				</Carousel.Item>
			{/each}
		</Carousel.Content>
	</Carousel.Viewport>
	<Carousel.Next />
</Story>

<Story
	name="Vertical"
	args={{
		class: 'flex flex-col items-center gap-4',
		'aria-label': 'Vertical project stages',
		orientation: 'vertical',
		options: { align: 'start' }
	}}
>
	<Carousel.Previous />
	<Carousel.Viewport>
		<Carousel.Content class="h-72">
			{#each slides as slide, index (slide)}
				<Carousel.Item aria-label={`${index + 1} of ${slides.length}`}>
					<div
						class="bg-card flex h-full items-center justify-center rounded-lg border p-8"
					>
						<span class="text-2xl font-semibold">{slide}</span>
					</div>
				</Carousel.Item>
			{/each}
		</Carousel.Content>
	</Carousel.Viewport>
	<Carousel.Next />
</Story>

<Story name="Custom controls">
	{#snippet template(args)}
		<div class="w-full">
			<Carousel.Root
				{...args}
				aria-label="Looping project stages"
				options={{ loop: true }}
				setCtx={(value) => (context = value)}
			>
				<Carousel.Viewport class="mask-none p-0">
					<Carousel.Content>
						{#each slides as slide, index (slide)}
							<Carousel.Item aria-label={`${index + 1} of ${slides.length}`}>
								<div
									class="bg-card flex h-48 items-center justify-center rounded-lg border p-8"
								>
									<span class="text-2xl font-semibold">{slide}</span>
								</div>
							</Carousel.Item>
						{/each}
					</Carousel.Content>
				</Carousel.Viewport>
			</Carousel.Root>
			<div class="mt-4 flex items-center justify-between gap-3">
				<Carousel.Previous {context} size="default">Previous slide</Carousel.Previous>
				<p class="text-muted-foreground text-sm" aria-live="polite">
					Position {(context?.selectedIndex ?? 0) + 1} of {slides.length}
				</p>
				<Carousel.Next {context} size="default">Next slide</Carousel.Next>
			</div>
		</div>
	{/snippet}
</Story>
