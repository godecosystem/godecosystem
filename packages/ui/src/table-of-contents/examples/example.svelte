<script lang="ts">
	import * as TOC from '@repo/ui/table-of-contents';

	let toc = $state<TOC.TOCContext>();
</script>

{#if toc}
	<p>Active section: {toc.activeItem?.text ?? 'None'}</p>
{/if}

<TOC.Provider selectors={['h2', 'h3']} onInit={(context) => (toc = context)}>
	{#snippet children({ toc: providerToc })}
		<div class="flex flex-wrap items-start gap-8">
			<div class="w-full max-w-56">
				<TOC.Nav>
					<div class="flex items-center gap-2 font-semibold">
						<TOC.RadialProgress />
						<span>On this page</span>
					</div>
					<TOC.List />
				</TOC.Nav>
			</div>

			<article class="min-w-0" {@attach providerToc.attachContainerElement}>
				<h2 id="overview" class="scroll-mt-20">Overview</h2>
				<p>Introduction to the article.</p>
				<h3 id="installation" class="scroll-mt-20">Installation</h3>
				<p>Installation instructions.</p>
				<h2 id="reference" class="scroll-mt-20">Reference</h2>
				<p>Reference material.</p>
			</article>
		</div>
	{/snippet}
</TOC.Provider>
