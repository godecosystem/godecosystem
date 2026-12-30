<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { Separator } from './';

	const { Story } = defineMeta({
		title: 'UI/Separator',
		component: Separator,
		tags: ['autodocs']
	});
</script>

<Story name="Horizontal" args={{ orientation: 'horizontal' }} />
<Story name="Vertical" args={{ orientation: 'vertical' }} />
<Story name="Decorative" args={{ decorative: true }} />
