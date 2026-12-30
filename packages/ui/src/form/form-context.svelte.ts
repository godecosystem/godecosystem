import { createContext, type Snippet } from 'svelte';

export type StringField = {
	name: string;
	state: { value: string; meta: { errors: unknown[]; isBlurred: boolean } };
	handleChange: (value: string) => void;
	handleBlur: () => void;
};

export type FormRootContext = {
	/** Renders the TanStack field for a string-valued field path. */
	field: Snippet<[name: string, children: Snippet<[StringField]>]>;
	readonly isSubmitting: boolean;
	readonly isSubmitSuccessful: boolean;
	readonly invalidSubmissions: number;
	isFieldActive: (field: StringField) => boolean;
	changeField: (field: StringField, value: string) => void;
	blurField: (field: StringField) => void;
};

export const [getFormRoot, setFormRoot] = createContext<FormRootContext>();

export class FormFieldContext {
	readonly #getId: () => string;
	readonly #getField: () => StringField;
	readonly #root: FormRootContext;
	descriptionIds = $state<string[]>([]);
	errorIds = $state<string[]>([]);
	checklists = $state<{ id: string; isVisible: () => boolean }[]>([]);
	focused = $state(false);

	constructor(getId: () => string, getField: () => StringField, root: FormRootContext) {
		this.#getId = getId;
		this.#getField = getField;
		this.#root = root;
	}

	get id(): string {
		return this.#getId();
	}

	get field(): StringField {
		return this.#getField();
	}

	get errors(): string[] {
		// Form-level validators can produce errors for fields that have not been activated.
		if (!this.#root.isFieldActive(this.field)) return [];
		return Array.from(
			// This set is a temporary deduplication value, not reactive state.
			// eslint-disable-next-line svelte/prefer-svelte-reactivity
			new Set(
				this.field.state.meta.errors.map((error: unknown) => {
					if (typeof error === 'string') return error;
					if (
						typeof error === 'object' &&
						error !== null &&
						'message' in error &&
						typeof error.message === 'string'
					) {
						return error.message;
					}
					return 'Invalid value.';
				})
			)
		);
	}
}

export const [getFormField, setFormField] = createContext<FormFieldContext>();
