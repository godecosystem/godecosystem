<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { Input } from '../input';
	import { Label } from './';

	const { Story } = defineMeta({
		title: 'UI/Label',
		component: Label,
		tags: ['autodocs']
	});
</script>

<Story name="default" asChild>
	<div class="grid gap-2">
		<Label for="label-example">Name</Label>
		<Input id="label-example" />
	</div>
</Story>
