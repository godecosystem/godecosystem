<script lang="ts">
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import { MarkdownRenderer } from '@repo/markdown/renderer';
	import type { ProcessedMarkdown } from '@repo/markdown/types';
	import * as Collapsible from '@repo/ui/collapsible';
	import * as Example from '@repo/ui/example';

	type Props = {
		source: ProcessedMarkdown['hast'];
	};

	let { source }: Props = $props();
</script>

<Example.Source class="component-example-source">
	<Collapsible.Root>
		<Collapsible.Trigger
			class="text-muted-foreground hover:text-foreground data-[state=open]:text-foreground group bg-muted flex w-full items-center px-4 py-3 text-left text-sm font-medium transition-[color]"
		>
			View Source
			<ChevronRightIcon
				class="ml-auto size-4 transition-[rotate] group-data-[state=open]:rotate-90"
			/>
		</Collapsible.Trigger>
		<Collapsible.Content>
			<MarkdownRenderer document={source} />
		</Collapsible.Content>
	</Collapsible.Root>
</Example.Source>

<style lang="postcss">
	:global(.component-example-source [data-slot='code-block']) {
		@apply rounded-none border-0 border-t;
	}
</style>
