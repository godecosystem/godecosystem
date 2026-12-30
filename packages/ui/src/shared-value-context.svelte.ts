import { getContext, setContext } from 'svelte';

export type SharedValueStorage = 'localStorage' | 'cookie' | false;

export type CreateSharedValueContextOptions<T = string> = {
	id: string;
	initialValue: T;
	storage?: SharedValueStorage;
	serialize?: (value: T) => string;
	deserialize?: (value: string) => T;
};

export class SharedValueContext<T = string> {
	#value = $state<T>(undefined as T);
	readonly #id: string;
	readonly #storage: SharedValueStorage;
	readonly #serialize: (value: T) => string;
	readonly #deserialize: (value: string) => T;

	constructor(options: CreateSharedValueContextOptions<T>) {
		this.#id = options.id;
		this.#storage = options.storage ?? false;
		this.#serialize = options.serialize ?? String;
		this.#deserialize = options.deserialize ?? ((v: string) => v as T);
		this.#value = this.#resolveInitialValue(options.initialValue);
	}

	get value() {
		return this.#value;
	}

	set value(v: T) {
		this.#value = v;
		this.#persist(v);
	}

	#resolveInitialValue(initialValue: T) {
		if (this.#storage === false || typeof window === 'undefined') return initialValue;

		if (this.#storage === 'localStorage') {
			const storedValue = window.localStorage.getItem(this.#id);
			return storedValue === null ? initialValue : this.#deserialize(storedValue);
		}

		const key = `${encodeURIComponent(this.#id)}=`;
		const storedValue = document.cookie
			.split(';')
			.map((cookie) => cookie.trim())
			.find((cookie) => cookie.startsWith(key))
			?.slice(key.length);
		return storedValue === undefined
			? initialValue
			: this.#deserialize(decodeURIComponent(storedValue));
	}

	#persist(value: T) {
		if (this.#storage === false || typeof window === 'undefined') return;

		const serializedValue = this.#serialize(value);
		if (this.#storage === 'localStorage') {
			window.localStorage.setItem(this.#id, serializedValue);
			return;
		}

		const secure = window.location.protocol === 'https:' ? '; Secure' : '';
		document.cookie = `${encodeURIComponent(this.#id)}=${encodeURIComponent(serializedValue)}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
	}
}

export function createSharedValueContext<T = string>(options: CreateSharedValueContextOptions<T>) {
	const ctx = new SharedValueContext(options);
	setContext(options.id, ctx);
	return ctx;
}

export function getSharedValueContext<T = string>(
	id: () => string | undefined
): SharedValueContext<T> | undefined {
	const resolvedId = id();
	if (!resolvedId) return undefined;

	const ctx = getContext<SharedValueContext<T>>(resolvedId);
	if (!ctx) {
		throw new Error(
			`[SharedValueContext] No context found for contextId "${resolvedId}". Did you call createSharedValueContext('${resolvedId}') in a parent component?`
		);
	}
	return ctx;
}
