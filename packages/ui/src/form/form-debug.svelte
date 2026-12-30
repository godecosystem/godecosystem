<script lang="ts" generics="TData">
	type FieldMeta = {
		errors: unknown[];
		isTouched: boolean;
		isBlurred: boolean;
		isDirty: boolean;
		isPristine: boolean;
		isDefaultValue: boolean;
		isValid: boolean;
		isValidating: boolean;
	};

	type DebugState = {
		values: TData;
		errors: unknown[];
		fieldMeta: Partial<Record<string, FieldMeta>>;
		isDirty: boolean;
		isPristine: boolean;
		isDefaultValue: boolean;
		isTouched: boolean;
		isBlurred: boolean;
		isValid: boolean;
		isValidating: boolean;
		canSubmit: boolean;
		isSubmitting: boolean;
		isSubmitted: boolean;
		isSubmitSuccessful: boolean;
		submissionAttempts: number;
	};

	type Props = {
		form: {
			useSelector: <TSelected>(selector: (state: DebugState) => TSelected) => {
				current: TSelected;
			};
		};
	};

	let { form }: Props = $props();

	// The form instance is stable for this component's lifetime.
	// svelte-ignore state_referenced_locally
	const state = form.useSelector((state) => ({
		values: state.values,
		errors: state.errors,
		fields: Object.fromEntries(
			Object.entries(state.fieldMeta).map(([name, meta]) => [
				name,
				meta && {
					errors: meta.errors,
					isDirty: meta.isDirty,
					isPristine: meta.isPristine,
					isDefaultValue: meta.isDefaultValue,
					isTouched: meta.isTouched,
					isBlurred: meta.isBlurred,
					isValid: meta.isValid,
					isValidating: meta.isValidating
				}
			])
		),
		isDirty: state.isDirty,
		isPristine: state.isPristine,
		isDefaultValue: state.isDefaultValue,
		isTouched: state.isTouched,
		isBlurred: state.isBlurred,
		isValid: state.isValid,
		isValidating: state.isValidating,
		canSubmit: state.canSubmit,
		isSubmitting: state.isSubmitting,
		isSubmitted: state.isSubmitted,
		isSubmitSuccessful: state.isSubmitSuccessful,
		submissionAttempts: state.submissionAttempts
	}));
</script>

<pre data-slot="form-debug" class="overflow-auto rounded-md border p-4 text-xs">{JSON.stringify(
		state.current,
		null,
		2
	)}</pre>
