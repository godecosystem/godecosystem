<script lang="ts">
	import * as v from 'valibot';

	import * as Form from '..';
	import { Input } from '../../input';

	type Props = {
		showOne?: boolean;
	};

	let { showOne = false }: Props = $props();

	const form = Form.createForm(() => ({
		defaultValues: { password: '' },
		validators: {
			onDynamic: v.object({
				password: v.pipe(
					v.string(),
					v.minLength(5, 'At least five characters'),
					v.regex(/[0-9]/, 'Contains a number')
				)
			})
		}
	}));
	const items = [
		{ label: 'At least five characters', check: (value: string) => value.length >= 5 },
		{ label: 'Contains a number', check: (value: string) => /[0-9]/.test(value) }
	];
</script>

<Form.Root {form}>
	<Form.Field name="password">
		<Form.Label>Password</Form.Label>
		<Form.Control>
			{#snippet children({ props, binding })}
				<Input {...props} bind:value={binding.value} />
			{/snippet}
		</Form.Control>
		<Form.FieldChecklist {items} data-testid="custom-checklist">
			{#snippet item(requirement, isError)}
				<span data-testid="custom-check" data-error={isError}>{requirement.label}</span>
			{/snippet}
		</Form.FieldChecklist>
		<Form.FieldErrors {showOne} data-testid="custom-errors">
			{#snippet item(error)}
				<strong data-testid="custom-error">Error: {error}</strong>
			{/snippet}
		</Form.FieldErrors>
	</Form.Field>
	<Form.SubmitButton>Save</Form.SubmitButton>
</Form.Root>
