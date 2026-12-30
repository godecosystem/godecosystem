<script lang="ts">
	import { resolve } from "$app/paths";
	import ArrowRight from "@lucide/svelte/icons/arrow-right";
	import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
	import { Button } from "@repo/ui/button";
	import * as CodeBlock from "@repo/ui/code-block";
	import { GradientFade } from "@repo/ui/gradient-fade";
	import { appConfig } from "#lib/shared/config/app/app.config.ts";

	import { getRouteContext } from "#lib/client/contexts/route-context.svelte.js";

	const routeContext = getRouteContext();
	let features = $derived.by(() => {
		const group = routeContext.getGroup("Features");
		if (!group) return [];

		return [
			...group.routes,
			...Object.values(group.subGroups ?? {}).flatMap((subGroup) => {
				const landing =
					subGroup.href && routeContext.getRoute(subGroup.href);
				return landing ? [landing] : subGroup.routes;
			}),
		].filter((route) => route.path || !route.href.includes("["));
	});

	const commands = ["bun install", "bun run dev"];
</script>

<GradientFade
	direction="bottom"
	class="animate-in fade-in-0 fill-mode-both top-header-total ease-linear [animation-range:0px_128px] [animation-timeline:scroll()]"
/>

<main class="-mt-6 grow">
	<section
		class="relative flex h-[calc(100dvh-3.5rem-1px)] max-h-232 min-h-128 items-center py-12"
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
		<div class="container-sm px-6 justify-center flex">
			<div class="grid gap-12">
				<h1
					class="text-5xl font-bold sm:text-7xl md:text-8xl lg:text-9xl transition-[font-size] font-mono uppercase"
				>
					{appConfig.name}
				</h1>
				<p
					class="text-muted-foreground max-w-sm md:max-w-md text-lg md:text-xl lg:max-w-lg lg:text-2xl leading-8 transition-[font-size]"
				>
					A collection of godot addons and templates useful for every
					project.
				</p>
				<div class="flex flex-wrap gap-3">
					<Button variant="secondary" href="/docs">
						Explore Documentation
						<ArrowRight />
					</Button>
				</div>
			</div>
		</div>
	</section>

	<section
		class="border-y bg-[repeating-linear-gradient(135deg,color-mix(in_oklch,var(--color-primary)_10%,transparent)_0_1px,transparent_1px_12px),linear-gradient(135deg,color-mix(in_oklch,var(--color-primary)_10%,transparent),var(--color-background))]"
	>
		<div
			class="container-sm grid gap-8 px-6 py-10 sm:py-14 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:items-center md:gap-16"
		>
			<div class="grid gap-3">
				<p class="font-mono text-xs font-semibold uppercase">
					01 / Start here
				</p>
				<h2 class="text-3xl font-bold sm:text-4xl">Make it yours.</h2>
				<p class="text-muted-foreground max-w-sm leading-7">
					Install dependencies and start the workspace from the
					repository root.
				</p>
				<div class="-ml-3 flex">
					<Button
						href="https://kit.svelte.dev/docs"
						target="_blank"
						rel="noreferrer"
						variant="link"
					>
						SvelteKit docs
						<ArrowUpRight />
					</Button>
					<Button
						href="https://turbo.build/repo/docs"
						target="_blank"
						rel="noreferrer"
						variant="link"
					>
						Turborepo docs
						<ArrowUpRight />
					</Button>
				</div>
			</div>
			<CodeBlock.Root>
				<CodeBlock.Header>
					<CodeBlock.Title>Terminal</CodeBlock.Title>
					<CodeBlock.Actions>
						<CodeBlock.CopyButton
							content={commands.join("\n")}
							aria-label="Copy setup commands"
						/>
					</CodeBlock.Actions>
				</CodeBlock.Header>
				<CodeBlock.Content
					aria-label="Setup commands"
					class="py-5 leading-7"
				>
					{#each commands as command (command)}
						<CodeBlock.Line code={command} hoverable />
					{/each}
				</CodeBlock.Content>
			</CodeBlock.Root>
		</div>
	</section>

	{#if features.length > 0}
		<section id="features" aria-labelledby="features-heading">
			<div class="container-sm grid gap-6 px-6 pt-16 pb-24">
				<div class="grid gap-3 pb-6">
					<p class="font-mono text-xs font-semibold uppercase">
						02 / Explore
					</p>
					<h2
						id="features-heading"
						class="text-4xl font-bold sm:text-5xl"
					>
						Features<span
							class="text-accent-foreground"
							aria-hidden="true"
						>
							.
						</span>
					</h2>
					<p class="text-muted-foreground max-w-sm">
						Working patterns and components, ready to explore and
						adapt.
					</p>
				</div>
				<div
					class="grid gap-6 border-t border-dashed pt-6 md:grid-cols-2"
				>
					{#each features as example, index (example.path ?? example.href)}
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
						<a
							href={example.path ??
								resolve(example.href.slice(1))}
							class="group hover:bg-muted focus-visible:bg-muted flex items-center gap-4 border-b p-4 transition-[translate,background-color,box-shadow] active:translate-y-px"
						>
							<span class="text-primary pt-1 font-mono text-xs">
								{String(index + 1).padStart(2, "0")}
							</span>
							<span>
								<span class="block text-lg font-bold">
									{example.title}
								</span><span
									class="text-muted-foreground mt-1 block text-sm leading-6"
								>
									{example.description}
								</span>
							</span>
							<ArrowUpRight
								class="text-muted-foreground group-hover:text-primary group-focus-visible:text-primary ml-auto size-4 shrink-0 transition-[translate] group-hover:translate-x-px group-hover:-translate-y-px"
							/>
						</a>
					{/each}
				</div>
			</div>
		</section>
	{/if}
</main>

<GradientFade direction="top" />
