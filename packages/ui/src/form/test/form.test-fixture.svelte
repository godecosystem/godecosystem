<script lang="ts">
	import type { ValidationLogicFn } from '@tanstack/svelte-form';
	import * as v from 'valibot';

	import * as Form from '..';
	import { Button, type ButtonSize, type ButtonVariant } from '../../button';
	import { Input } from '../../input';
	import { Textarea } from '../../textarea';

	type Props = {
		onSubmit?: (value: { name: string }) => void | Promise<void>;
		disabled?: boolean;
		multiline?: boolean;
		native?: boolean;
		size?: ButtonSize;
		variant?: ButtonVariant;
		fieldId?: string;
		twoFields?: boolean;
		debug?: boolean;
		onValidate?: () => void;
		validationLogic?: ValidationLogicFn;
		asyncValidation?: boolean;
		showOne?: boolean;
		checklist?: boolean;
		checklistVisibility?: Form.FieldChecklistVisibility;
		allowHideControl?: boolean;
	};

	let {
		onSubmit,
		disabled = false,
		multiline = false,
		native = false,
		size,
		variant,
		fieldId,
		twoFields = false,
		debug = false,
		onValidate,
		validationLogic,
		asyncValidation = false,
		showOne,
		checklist = false,
		checklistVisibility,
		allowHideControl = false
	}: Props = $props();

	let showControl = $state(true);
	const schema = v.object({
		name: v.pipe(
			v.string(),
			v.transform((value) => {
				onValidate?.();
				return value;
			}),
			v.minLength(2, 'Enter at least 2 characters.'),
			v.check((value) => value !== 'A' && value !== 'AA', 'Enter a different name.')
		),
		nickname: v.union([
			v.literal(''),
			v.pipe(v.string(), v.minLength(2, 'Enter at least 2 nickname characters.'))
		])
	});

	const form = Form.createForm(() => ({
		defaultValues: { name: '', nickname: '' },
		validators: {
			onDynamic: asyncValidation ? undefined : schema,
			onDynamicAsync: asyncValidation ? schema : undefined
		},
		...(validationLogic ? { validationLogic } : {}),
		onSubmit: async ({ value }) => {
			await onSubmit?.({ name: value.name });
		}
	}));
</script>

<Form.Root {form} class="grid max-w-sm gap-4">
	<Form.Field name="name" id={fieldId} class="fixture-field">
		<Form.Label>Display name</Form.Label>
		{#if showControl}
			<Form.Control>
				{#snippet children({ props, binding })}
					{#if native}
						<input
							{...props}
							bind:value={binding.value}
							placeholder="Your name"
							{disabled}
						/>
					{:else if multiline}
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
		{/if}
		<Form.Description>The name shown on your resume.</Form.Description>
		{#if checklist}
			<Form.FieldChecklist
				items={[
					{ label: 'At least two characters', check: (value) => value.length >= 2 },
					{ label: 'Contains a capital letter', check: (value) => /[A-Z]/.test(value) }
				]}
				visibility={checklistVisibility}
				class="fixture-checklist"
				data-testid="checklist"
			/>
		{/if}
		<Form.FieldErrors {showOne} class="fixture-errors" data-testid="field-errors" />
	</Form.Field>
	{#if allowHideControl}
		<Button onclick={() => (showControl = false)}>Hide control</Button>
	{/if}
	{#if twoFields}
		<Form.Field name="nickname">
			<Form.Label>Nickname</Form.Label>
			<Form.Control>
				{#snippet children({ props, binding })}
					<Input {...props} bind:value={binding.value} />
				{/snippet}
			</Form.Control>
			<Form.FieldErrors />
		</Form.Field>
	{/if}
	<Form.SubmitButton {disabled} {size} {variant} successDuration={0}>Save</Form.SubmitButton>
	<Button {disabled} onclick={() => form.setFieldValue('name', 'Ada')}>Set example value</Button>
	<Button {disabled} onclick={() => form.reset()}>Reset</Button>
</Form.Root>
{#if debug}
	<Form.Debug {form} />
{/if}
