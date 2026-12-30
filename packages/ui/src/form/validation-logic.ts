import { defaultValidationLogic, type ValidationLogicFn } from '@tanstack/svelte-form';
import { SvelteSet } from 'svelte/reactivity';

import type { StringField } from './form-context.svelte';

type InteractionState = {
	active: SvelteSet<string>;
	validate: boolean;
	isDefault: () => boolean;
};

const interactions = new WeakMap<object, InteractionState>();

export function registerForm(form: object, isDefault: () => boolean): void {
	interactions.set(form, { active: new SvelteSet(), validate: false, isDefault });
}

export function isFieldActive(form: object, field: StringField, submitted: boolean): boolean {
	const interaction = interactions.get(form);
	return (
		submitted ||
		(interaction
			? !interaction.isDefault() ||
				(field.state.meta.isBlurred && interaction.active.has(field.name))
			: field.state.meta.isBlurred)
	);
}

export function interactWithField(
	form: object,
	field: StringField,
	submitted: boolean,
	event: 'blur' | 'change',
	action: () => void
): void {
	const interaction = interactions.get(form);
	if (!interaction || !interaction.isDefault()) {
		action();
		return;
	}

	if (!field.state.meta.isBlurred && !submitted) interaction.active.delete(field.name);
	const active = submitted || interaction.active.has(field.name);
	const validate = event === 'change' ? active : !active && field.state.value !== '';
	if (event === 'blur' && validate) interaction.active.add(field.name);

	const previous = interaction.validate;
	interaction.validate = validate;
	try {
		action();
	} finally {
		interaction.validate = previous;
	}
}

/**
 * Runs onDynamic on the first non-empty blur, then on change, and always on submit.
 * The form components provide the current field interaction to form-level validators.
 */
export const blurOrChangeValidationLogic: ValidationLogicFn = (props) => {
	const { event, validators } = props;
	const runDynamic =
		event.type === 'submit' ||
		((event.type === 'change' || event.type === 'blur') &&
			interactions.get(props.form)?.validate === true);

	return defaultValidationLogic({
		...props,
		runValidation: (defaults) =>
			props.runValidation({
				...defaults,
				validators: runDynamic
					? [
							...defaults.validators,
							{
								fn: event.async
									? validators?.onDynamicAsync
									: validators?.onDynamic,
								cause: 'dynamic'
							}
						]
					: defaults.validators
			})
	});
};
