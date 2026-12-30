<script lang="ts">
	import * as Form from '@repo/ui/form';
	import { Input } from '@repo/ui/input';
	import * as v from 'valibot';

	const schema = v.object({
		name: v.pipe(v.string(), v.minLength(2, 'Enter at least 2 characters.'))
	});

	const form = Form.createForm(() => ({
		defaultValues: { name: '' },
		validators: { onDynamic: schema },
		onSubmit: async () => {
			// Save value in the application.
		}
	}));
</script>

<Form.Root {form}>
	<div class="grid gap-4">
		<Form.Field name="name">
			<Form.Label>Name</Form.Label>
			<Form.Control>
				{#snippet children({ props, binding })}
					<Input {...props} bind:value={binding.value} />
				{/snippet}
			</Form.Control>
			<Form.Description>Enter your preferred name.</Form.Description>
			<Form.FieldErrors />
		</Form.Field>
		<Form.SubmitButton>Save</Form.SubmitButton>
	</div>
</Form.Root>
