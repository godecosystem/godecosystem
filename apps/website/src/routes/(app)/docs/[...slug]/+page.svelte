<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
	import { SEO } from '@repo/components/seo';
	import { MarkdownRenderer } from '@repo/markdown/renderer';
	import { Button } from '@repo/ui/button';
	import { getTOCContext } from '@repo/ui/table-of-contents';

	import DocActions from '#lib/client/components/doc-actions/doc-actions.svelte';
	import { markdownComponents } from '#lib/shared/config/markdown/markdown-components.config.js';

	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const toc = getTOCContext();
</script>

<SEO
	title={`${data.tab.title}: ${data.title}`}
	description={data.description}
	image={asset('og.png')}
	imageAlt="Godecosystem - Godot addons and documentation"
	schemaType="WebPage"
/>

{#key `${data.tab.slug}/${data.slug}`}
	<article class="ly:py-12 flex min-w-0 grow flex-col p-6 transition-[padding] lg:px-14">
		<header class="flex flex-col gap-2 border-b pb-6">
			<span class="text-primary text-sm font-bold">
				{data.groupTitle ?? data.tab.title}
			</span>
			<h1 id="doc-title" class="text-3xl font-extrabold sm:text-4xl">
				{data.title}
			</h1>
			{#if data.description}
				<p class="text-muted-foreground text-lg">{data.description}</p>
			{/if}
			<DocActions
				github={data.tab.github}
				title={data.tab.title}
				pagePath={resolve('/(app)/docs/[...slug]', {
					slug: [data.tab.slug, data.slug].filter(Boolean).join('/')
				})}
				markdownPath={resolve('/(app)/docs/[...slug].md', {
					slug: [data.tab.slug, data.slug].filter(Boolean).join('/')
				})}
				source={data.source}
			/>
		</header>

		<div
			{@attach toc.attachContainerElement}
			class="**:[[id]]:scroll-mt-64 [&>*:not([class*='mt-']):not([class*='my-']):not([class*='m-'])]:mt-6"
		>
			<MarkdownRenderer document={data.document} components={markdownComponents} />
		</div>

		{#if data.previous || data.next}
			<footer class="mt-auto">
				<nav
					aria-label="Page navigation"
					class="mt-12 grid gap-4 border-t pt-6 sm:grid-cols-2"
				>
					{#if data.previous}
						<Button
							variant="outline"
							href={resolve('/(app)/docs/[...slug]', {
								slug: [data.tab.slug, data.previous.slug].filter(Boolean).join('/')
							})}
							aria-label="Previous: {data.previous.title}"
							class="group h-auto min-w-0 flex-col items-start p-4 text-left"
						>
							<span
								class="group-hover:text-primary flex items-center gap-2 font-semibold"
							>
								<ArrowLeftIcon class="size-4 shrink-0" />
								{data.previous.title}
							</span>
							{#if data.previous.description}
								<span
									class="text-muted-foreground w-full truncate text-sm font-normal"
									>{data.previous.description}</span
								>
							{/if}
						</Button>
					{/if}
					{#if data.next}
						<Button
							variant="outline"
							href={resolve('/(app)/docs/[...slug]', {
								slug: [data.tab.slug, data.next.slug].filter(Boolean).join('/')
							})}
							aria-label="Next: {data.next.title}"
							class="group h-auto min-w-0 flex-col items-end p-4 text-right sm:col-start-2"
						>
							<span
								class="group-hover:text-primary flex items-center justify-end gap-2 font-semibold"
							>
								{data.next.title}
								<ArrowRightIcon class="size-4 shrink-0" />
							</span>
							{#if data.next.description}
								<span
									class="text-muted-foreground w-full truncate text-sm font-normal"
									>{data.next.description}</span
								>
							{/if}
						</Button>
					{/if}
				</nav>
			</footer>
		{/if}
	</article>
{/key}
