<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { CopyButton, CopyButtonTooltip } from './';

	const { Story } = defineMeta({
		title: 'UI/Copy Button',
		component: CopyButton,
		tags: ['autodocs'],
		args: { content: 'Text copied from the Copy Button story' }
	});
</script>

<Story name="default" />
<Story name="small" args={{ size: 'sm' }} />
<Story name="With tooltip">
	{#snippet template(args)}
		<CopyButtonTooltip {...args} size="icon-sm" aria-label="Copy example" />
	{/snippet}
</Story>
