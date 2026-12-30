<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import {
		Table,
		TableBody,
		TableCaption,
		TableCell,
		TableFooter,
		TableHead,
		TableHeader,
		TableRow,
		TableWrapper
	} from './';

	const { Story } = defineMeta({
		title: 'UI/Table',
		component: TableWrapper,
		tags: ['autodocs']
	});
</script>

<Story name="default">
	<Table>
		<TableCaption>Example contacts</TableCaption>
		<TableHeader>
			<TableRow>
				<TableHead scope="col">Name</TableHead>
				<TableHead scope="col">Email</TableHead>
			</TableRow>
		</TableHeader>
		<TableBody>
			<TableRow>
				<TableCell>Alice</TableCell>
				<TableCell>alice@example.com</TableCell>
			</TableRow>
			<TableRow>
				<TableCell>Bob</TableCell>
				<TableCell>bob@example.com</TableCell>
			</TableRow>
		</TableBody>
		<TableFooter>
			<TableRow><TableCell colspan={2}>2 contacts</TableCell></TableRow>
		</TableFooter>
	</Table>
</Story>
