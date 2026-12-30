import {
	createForm as createTanStackForm,
	type FormAsyncValidateOrFn,
	type FormOptions,
	type FormValidateOrFn
} from '@tanstack/svelte-form';

import { blurOrChangeValidationLogic, registerForm } from './validation-logic';

export function createForm<
	TData,
	TOnMount extends undefined | FormValidateOrFn<TData>,
	TOnChange extends undefined | FormValidateOrFn<TData>,
	TOnChangeAsync extends undefined | FormAsyncValidateOrFn<TData>,
	TOnBlur extends undefined | FormValidateOrFn<TData>,
	TOnBlurAsync extends undefined | FormAsyncValidateOrFn<TData>,
	TOnSubmit extends undefined | FormValidateOrFn<TData>,
	TOnSubmitAsync extends undefined | FormAsyncValidateOrFn<TData>,
	TOnDynamic extends undefined | FormValidateOrFn<TData>,
	TOnDynamicAsync extends undefined | FormAsyncValidateOrFn<TData>,
	TOnServer extends undefined | FormAsyncValidateOrFn<TData>,
	TSubmitMeta
>(
	options?: () => FormOptions<
		TData,
		TOnMount,
		TOnChange,
		TOnChangeAsync,
		TOnBlur,
		TOnBlurAsync,
		TOnSubmit,
		TOnSubmitAsync,
		TOnDynamic,
		TOnDynamicAsync,
		TOnServer,
		TSubmitMeta
	>
) {
	const form = createTanStackForm<
		TData,
		TOnMount,
		TOnChange,
		TOnChangeAsync,
		TOnBlur,
		TOnBlurAsync,
		TOnSubmit,
		TOnSubmitAsync,
		TOnDynamic,
		TOnDynamicAsync,
		TOnServer,
		TSubmitMeta
	>(() => ({
		validationLogic: blurOrChangeValidationLogic,
		...options?.()
	}));
	registerForm(form, () => form.options.validationLogic === blurOrChangeValidationLogic);
	return form;
}
