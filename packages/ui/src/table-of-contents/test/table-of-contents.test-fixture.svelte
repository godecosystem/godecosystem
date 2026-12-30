<script lang="ts">
	import * as TOC from '../index';

	let { live = false, onInit }: { live?: boolean; onInit?: (toc: TOC.TOCContext) => void } =
		$props();
</script>

<TOC.Provider
	initialEntries={[
		{ id: 'overview', text: 'Overview', tagLevel: 2 },
		{ id: 'install guide', text: 'Install guide', tagLevel: 3 },
		{ id: 'reference', text: 'Reference', tagLevel: 2 }
	]}
	detectIfReachedBottom={false}
	{onInit}
>
	{#snippet children({ toc })}
		<TOC.Nav>
			<TOC.List />
			<TOC.RadialProgress />
		</TOC.Nav>
		{#if live}
			<article {@attach toc.attachContainerElement}>
				<h2 id="article-heading">Article heading</h2>
				<h3 id="article-detail">Article detail</h3>
				<h2>Heading without an ID</h2>
				<h2 id="ignored" data-ignore-toc="true">Ignored heading</h2>
			</article>
		{/if}
	{/snippet}
</TOC.Provider>
