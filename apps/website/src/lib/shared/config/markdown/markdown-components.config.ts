import { defineMarkdownComponents } from '@repo/markdown/registry';
import { Badge } from '@repo/ui/badge';
import { Button } from '@repo/ui/button';
import * as Collapsible from '@repo/ui/collapsible';

import MarkdownCounter from '#lib/client/components/markdown-example/markdown-counter.svelte';
import FileTree from '#lib/client/components/markdown-file-tree/file-tree.svelte';

export const markdownComponents = defineMarkdownComponents({
	'@godeco/docs-file-tree': {
		FileTree: { component: FileTree, props: { source: { required: true }, options: {} } }
	},
	'@repo/ui/badge': {
		Badge: {
			component: Badge,
			props: {
				variant: { enum: ['default', 'success', 'outline'] }
			}
		}
	},
	'@repo/ui/button': {
		Button: { component: Button }
	},
	'@repo/ui/collapsible': {
		Root: { component: Collapsible.Root },
		Trigger: { component: Collapsible.Trigger },
		Content: { component: Collapsible.Content }
	},
	'#lib/client/components/markdown-example/markdown-counter.svelte': {
		MarkdownCounter: { component: MarkdownCounter }
	}
});
