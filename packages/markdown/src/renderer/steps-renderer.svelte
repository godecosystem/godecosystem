<script lang="ts">
	import { Steps } from '@repo/ui/steps';

	import type { MarkdownComponentProps } from './types.js';

	let { node, children }: MarkdownComponentProps = $props();
</script>

<Steps start={typeof node.properties.start === 'number' ? node.properties.start : undefined}>
	{@render children?.()}
</Steps>
