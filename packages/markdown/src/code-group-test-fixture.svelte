<script lang="ts">
	import { createSharedValueContext } from '@repo/ui/shared-value-context.svelte';

	import MarkdownRenderer from './renderer/markdown-renderer.svelte';

	let { document }: { document: unknown } = $props();

	createSharedValueContext({ id: 'package-manager', initialValue: 'npm' });
</script>

<MarkdownRenderer {document} />
