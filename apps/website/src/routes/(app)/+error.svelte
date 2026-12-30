<script lang="ts">
	import { page } from '$app/state';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { Button } from '@repo/ui/button';
	import * as SearchDialog from '@repo/ui/search-dialog';

	import ErrorPage from '#lib/client/components/error-page/error-page.svelte';

	const searchContext = SearchDialog.getSearch();

	const results = $derived(
		searchContext.getResults(page.url.pathname.replaceAll(/\s+/g, ' ').trim(), 3)
	);
</script>

<ErrorPage>
	{#if page.status === 404 && results.size > 0}
		<div
			data-slot="card-content"
			class="h-auto overflow-hidden transition-[height] duration-300 ease-out [interpolate-size:allow-keywords] starting:h-0"
		>
			<div class="flex flex-col gap-6 border-t p-6">
				<div class="text-center">Were you looking for?</div>
				<div class="flex flex-col gap-3">
					{#each results.entries() as [group, data] (group)}
						{#each data.items as { title, href, icon: Icon } (href)}
							<Button {href} variant="outline" class="bg-background w-full">
								{#if Icon}
									<div class="flex items-center gap-3">
										{#if typeof Icon === 'string'}
											<span class="size-4 shrink-0">{Icon}</span>
										{:else}
											<Icon class="size-4 shrink-0" />
										{/if}
										<h3 class="font-medium">
											{title}
										</h3>
									</div>
								{:else}
									<h3 class="font-medium">
										{title}
									</h3>
								{/if}
								<ChevronRight class="ml-auto size-4 shrink-0" />
							</Button>
						{/each}
					{/each}
				</div>
			</div>
		</div>
	{/if}
</ErrorPage>
