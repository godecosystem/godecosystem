<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { Button } from '../button';
	import {
		AlertDialog,
		AlertDialogAction,
		AlertDialogBody,
		AlertDialogCancel,
		AlertDialogContent,
		AlertDialogDescription,
		AlertDialogFooter,
		AlertDialogHeader,
		AlertDialogTitle,
		AlertDialogTrigger
	} from './';

	const { Story } = defineMeta({
		title: 'UI/Alert Dialog',
		component: AlertDialog,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	let confirmationOpen = $state(false);
	let destructiveOpen = $state(false);
</script>

<Story name="Confirmation" asChild>
	<AlertDialog bind:open={confirmationOpen}>
		<AlertDialogTrigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline">Continue</Button>
			{/snippet}
		</AlertDialogTrigger>
		<AlertDialogContent>
			<AlertDialogHeader>
				<AlertDialogTitle>Continue with changes?</AlertDialogTitle>
				<AlertDialogDescription>Your changes will be applied.</AlertDialogDescription>
			</AlertDialogHeader>
			<AlertDialogBody>Review your changes before continuing.</AlertDialogBody>
			<AlertDialogFooter>
				<AlertDialogCancel>Cancel</AlertDialogCancel>
				<AlertDialogAction onclick={() => (confirmationOpen = false)}
					>Continue</AlertDialogAction
				>
			</AlertDialogFooter>
		</AlertDialogContent>
	</AlertDialog>
</Story>

<Story name="Destructive action" asChild>
	<AlertDialog bind:open={destructiveOpen}>
		<AlertDialogTrigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline">Delete item</Button>
			{/snippet}
		</AlertDialogTrigger>
		<AlertDialogContent>
			<AlertDialogHeader>
				<AlertDialogTitle>Delete item?</AlertDialogTitle>
				<AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
			</AlertDialogHeader>
			<AlertDialogFooter>
				<AlertDialogCancel size="sm">Cancel</AlertDialogCancel>
				<AlertDialogAction
					variant="destructive"
					size="sm"
					onclick={() => (destructiveOpen = false)}
				>
					Delete
				</AlertDialogAction>
			</AlertDialogFooter>
		</AlertDialogContent>
	</AlertDialog>
</Story>
