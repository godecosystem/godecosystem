<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { GradientFade } from './';

	const { Story } = defineMeta({
		title: 'UI/Gradient Fade',
		component: GradientFade,
		tags: ['autodocs'],
		args: { class: 'h-24 w-48' }
	});
</script>

<Story name="Top" args={{ direction: 'top' }} />
<Story name="Top Right" args={{ direction: 'top-right' }} />
<Story name="Right" args={{ direction: 'right' }} />
<Story name="Bottom Right" args={{ direction: 'bottom-right' }} />
<Story name="Bottom" args={{ direction: 'bottom' }} />
<Story name="Bottom Left" args={{ direction: 'bottom-left' }} />
<Story name="Left" args={{ direction: 'left' }} />
<Story name="Top Left" args={{ direction: 'top-left' }} />
