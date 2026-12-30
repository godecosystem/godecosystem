<script lang="ts">
	import type { Snippet } from "svelte";
	import { type Component } from "svelte";

	import Highlighter from "../highlighter";

	type Props = {
		children: Snippet;
		title: string;
		icon?: string | Component | null;
		query?: string;
		action?: Snippet;
	};

	let { children, title, icon: Icon, query = "", action }: Props = $props();
</script>

<section class="group">
	<header class="pointer-events-none sticky top-0 z-10">
		<div
			class="bg-background pointer-events-auto flex items-center gap-2 px-0 pt-4"
		>
			{#if Icon}
				{#if typeof Icon === "string"}
					<span class="size-4 shrink-0">{Icon}</span>
				{:else}
					<Icon class="size-4 shrink-0" />
				{/if}
			{/if}
			<h2 class="min-w-0 flex-1 font-medium">
				<Highlighter text={title} {query} />
			</h2>
			{@render action?.()}
		</div>
		<div class="from-background sticky top-0 h-4 bg-linear-to-b"></div>
	</header>

	<div class="flex flex-col gap-2 px-0">
		{@render children?.()}
	</div>
</section>
