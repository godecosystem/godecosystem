<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import * as v from 'valibot';

	import { Button, type ButtonSize, type ButtonVariant } from '../button';
	import { Input } from '../input';
	import { Textarea } from '../textarea';
	import * as Form from './';

	type Args = {
		disabled?: boolean;
		control?: 'input' | 'textarea' | 'native';
		size?: ButtonSize;
		variant?: ButtonVariant;
		successDuration?: number;
		showOne?: boolean;
		checklistVisibility?: Form.FieldChecklistVisibility;
	};

	const schema = v.object({
		name: v.pipe(v.string(), v.minLength(2, 'Enter at least 2 characters.'))
	});

	const passwordChecklist = [
		{ label: 'Please enter your password.', check: (value: string) => value.length > 0 },
		{
			label: 'Your password must be at least 8 characters long.',
			check: (value: string) => value.length >= 8
		},
		{
			label: 'Your password must be 128 characters or fewer.',
			check: (value: string) => value.length <= 128
		},
		{
			label: 'Must include at least one lowercase letter.',
			check: (value: string) => /[a-z]/.test(value)
		},
		{
			label: 'Must include at least one uppercase letter.',
			check: (value: string) => /[A-Z]/.test(value)
		},
		{
			label: 'Must include at least one number.',
			check: (value: string) => /[0-9]/.test(value)
		},
		{
			label: 'Must include at least one special character.',
			check: (value: string) => /[^a-zA-Z0-9]/.test(value)
		}
	] satisfies Form.FieldChecklistItem[];

	const passwordSchema = v.pipe(
		v.string(),
		v.rawCheck(({ dataset, addIssue }) => {
			if (typeof dataset.value !== 'string') return;
			for (const item of passwordChecklist) {
				if (!item.check(dataset.value)) addIssue({ message: item.label });
			}
		})
	);

	const { Story } = defineMeta({
		title: 'UI/Form',
		tags: ['autodocs'],
		args: {
			disabled: false,
			control: 'input',
			size: 'default',
			variant: 'default',
			successDuration: 3000,
			showOne: false,
			checklistVisibility: 'always'
		},
		argTypes: {
			disabled: { control: 'boolean' },
			successDuration: { control: { type: 'number', min: 0, step: 100 } },
			showOne: { control: 'boolean' },
			checklistVisibility: {
				control: 'select',
				options: ['always', 'onError', 'onFocus']
			},
			control: { control: 'select', options: ['input', 'textarea', 'native'] },
			size: {
				control: 'select',
				options: ['default', 'sm', 'lg', 'icon', 'icon-sm', 'icon-lg', 'icon-xs']
			},
			variant: {
				control: 'select',
				options: [
					'default',
					'secondary',
					'destructive',
					'outline',
					'outline-background',
					'outline-destructive',
					'ghost',
					'link',
					'foreground',
					'muted',
					'flat'
				]
			}
		}
	});
</script>

<script lang="ts">
	const form = Form.createForm(() => ({
		defaultValues: { name: '' },
		validators: { onDynamic: schema },
		onSubmit: async () => {
			await new Promise<void>((resolve) => setTimeout(resolve, 1200));
		}
	}));
	const passwordForm = Form.createForm(() => ({
		defaultValues: { password: '' },
		validators: { onDynamic: v.object({ password: passwordSchema }) }
	}));
</script>

{#snippet example({ disabled, control, size, variant, successDuration, showOne }: Args)}
	<Form.Root {form} class="grid max-w-sm gap-4">
		<Form.Field name="name">
			<Form.Label>Display name</Form.Label>
			<Form.Control>
				{#snippet children({ props, binding })}
					{#if control === 'native'}
						<input
							{...props}
							bind:value={binding.value}
							placeholder="Your name"
							{disabled}
						/>
					{:else if control === 'textarea'}
						<Textarea
							{...props}
							bind:value={binding.value}
							placeholder="Your name"
							{disabled}
						/>
					{:else}
						<Input
							{...props}
							bind:value={binding.value}
							placeholder="Your name"
							{disabled}
						/>
					{/if}
				{/snippet}
			</Form.Control>
			<Form.Description>The name shown on your resume.</Form.Description>
			<Form.FieldErrors {showOne} />
		</Form.Field>
		<Form.SubmitButton {disabled} {size} {variant} {successDuration}>Save</Form.SubmitButton>
		<Button {disabled} onclick={() => form.reset()}>Reset</Button>
	</Form.Root>
	<Form.Debug {form} />
{/snippet}

<Story name="Validation and submission">
	{#snippet template(args: Args)}
		{@render example(args)}
	{/snippet}
</Story>

<Story name="Password checklist">
	{#snippet template({ checklistVisibility }: Args)}
		<Form.Root form={passwordForm} class="grid max-w-sm gap-4">
			<Form.Field name="password">
				<Form.Label>Password</Form.Label>
				<Form.Control>
					{#snippet children({ props, binding })}
						<Input {...props} type="password" bind:value={binding.value} />
					{/snippet}
				</Form.Control>
				<Form.FieldChecklist items={passwordChecklist} visibility={checklistVisibility} />
			</Form.Field>
			<Form.SubmitButton>Save</Form.SubmitButton>
		</Form.Root>
	{/snippet}
</Story>

<Story name="Customized checklist">
	{#snippet template()}
		<Form.Root form={passwordForm} class="grid max-w-sm gap-4">
			<Form.Field name="password">
				<Form.Label>Password</Form.Label>
				<Form.Control>
					{#snippet children({ props, binding })}
						<Input {...props} type="password" bind:value={binding.value} />
					{/snippet}
				</Form.Control>
				<Form.FieldChecklist items={passwordChecklist}>
					{#snippet item(requirement, isError)}
						<span aria-hidden="true">{isError ? '!' : '+'}</span>
						<span>{requirement.label}</span>
					{/snippet}
				</Form.FieldChecklist>
			</Form.Field>
			<Form.SubmitButton>Save</Form.SubmitButton>
		</Form.Root>
	{/snippet}
</Story>

<Story name="Customized field errors">
	{#snippet template({ showOne }: Args)}
		<Form.Root {form} class="grid max-w-sm gap-4">
			<Form.Field name="name">
				<Form.Label>Display name</Form.Label>
				<Form.Control>
					{#snippet children({ props, binding })}
						<Input {...props} bind:value={binding.value} />
					{/snippet}
				</Form.Control>
				<Form.FieldErrors {showOne}>
					{#snippet item(error)}
						<strong>{error}</strong>
					{/snippet}
				</Form.FieldErrors>
			</Form.Field>
			<Form.SubmitButton>Save</Form.SubmitButton>
		</Form.Root>
	{/snippet}
</Story>
