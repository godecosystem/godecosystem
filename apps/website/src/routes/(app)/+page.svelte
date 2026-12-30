<script lang="ts">
	import { resolve } from '$app/paths';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import { Button } from '@repo/ui/button';
	import { GradientFade } from '@repo/ui/gradient-fade';

	import { LogoWithText } from '#lib/client/components/logo/index.js';
</script>

<GradientFade
	direction="bottom"
	class="animate-in fade-in-0 fill-mode-both top-header-total ease-linear [animation-range:0px_128px] [animation-timeline:scroll()]"
/>

<main class="-my-6 grow">
	<section
		class="relative flex h-[calc(100dvh-var(--spacing-header-total))] max-h-256 min-h-128 items-center py-12"
	>
		<div
			class="absolute inset-0 -z-1 bg-[radial-gradient(100%_100%_at_50%_0%,var(--color-muted)_0%,transparent_100%)]"
		></div>
		<svg
			class="pointer-events-none absolute inset-0 -z-1 size-full opacity-50 mix-blend-soft-light"
			aria-hidden="true"
		>
			<filter id="hero-noise">
				<feTurbulence
					type="fractalNoise"
					baseFrequency="0.8"
					numOctaves="1"
					stitchTiles="stitch"
				/>
			</filter>
			<rect width="100%" height="100%" filter="url(#hero-noise)" />
		</svg>
		<div class="container-sm flex justify-center px-6">
			<div class="grid gap-12">
				<h1>
					<LogoWithText
						class="text-4xl transition-[font-size] sm:text-6xl md:text-7xl lg:text-8xl"
					/>
				</h1>
				<p
					class="text-muted-foreground max-w-sm text-lg leading-8 transition-[font-size] md:max-w-md md:text-xl lg:max-w-lg lg:text-2xl"
				>
					A collection of godot addons and templates useful for every project.
				</p>
				<div class="flex flex-wrap gap-3">
					<Button variant="secondary" href={resolve('/(app)/docs')}>
						Explore Documentation
						<ArrowRight />
					</Button>
				</div>
			</div>
		</div>
	</section>
</main>

<GradientFade direction="top" />
