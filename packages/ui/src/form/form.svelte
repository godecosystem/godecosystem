<script lang="ts" generics="TData">
	import type { DeepKeysOfType } from '@tanstack/svelte-form';
	import type { Component, Snippet } from 'svelte';
	import type { HTMLFormAttributes } from 'svelte/elements';

	import { setFormRoot, type StringField } from './form-context.svelte';
	import { interactWithField, isFieldActive } from './validation-logic';

	type FieldName = DeepKeysOfType<TData, string>;
	type FormState = {
		isSubmitting: boolean;
		isSubmitSuccessful: boolean;
		submissionAttempts: number;
	};

	type Props = Omit<HTMLFormAttributes, 'onsubmit'> & {
		form: {
			state: { values: TData; isSubmitSuccessful: boolean };
			handleSubmit: () => Promise<void>;
			useSelector: <TSelected>(selector: (state: FormState) => TSelected) => {
				current: TSelected;
			};
			Field: Component<{ name: FieldName; children: Snippet<[StringField]> }>;
		};
	};

	let { form, children, ...restProps }: Props = $props();

	// The form instance is created once by the parent and is stable for this component's lifetime.
	// svelte-ignore state_referenced_locally
	const isSubmitting = form.useSelector((state) => state.isSubmitting);
	// svelte-ignore state_referenced_locally
	const isSubmitSuccessful = form.useSelector((state) => state.isSubmitSuccessful);
	// svelte-ignore state_referenced_locally
	const submissionAttempts = form.useSelector((state) => state.submissionAttempts);
	let invalidSubmissions = $state(0);

	setFormRoot({
		field,
		isFieldActive: (field) => isFieldActive(form, field, submissionAttempts.current > 0),
		changeField: (field, value) =>
			interactWithField(form, field, submissionAttempts.current > 0, 'change', () =>
				field.handleChange(value)
			),
		blurField: (field) =>
			interactWithField(form, field, submissionAttempts.current > 0, 'blur', () =>
				field.handleBlur()
			),
		get isSubmitting() {
			return isSubmitting.current;
		},
		get isSubmitSuccessful() {
			return isSubmitSuccessful.current;
		},
		get invalidSubmissions() {
			return invalidSubmissions;
		}
	});

	function isStringFieldName(name: string): name is FieldName {
		let value: unknown = form.state.values;
		for (const key of name.replace(/\[(\d+)\]/g, '.$1').split('.')) {
			value =
				typeof value === 'object' && value !== null ? Reflect.get(value, key) : undefined;
		}
		if (typeof value !== 'string') {
			throw new Error(`Form.Field "${name}" must refer to a string value.`);
		}
		return true;
	}
</script>

{#snippet field(name: string, content: Snippet<[StringField]>)}
	{#if isStringFieldName(name)}
		<form.Field {name}>
			{#snippet children(field)}
				{@render content(field)}
			{/snippet}
		</form.Field>
	{/if}
{/snippet}

<form
	novalidate
	{...restProps}
	data-slot="form"
	onsubmit={(event) => {
		event.preventDefault();
		event.stopPropagation();
		void form
			.handleSubmit()
			.then(() => {
				if (!form.state.isSubmitSuccessful) invalidSubmissions++;
			})
			.catch((cause: unknown) => {
				console.error('Form submission failed.', cause);
			});
	}}
>
	{@render children?.()}
</form>
