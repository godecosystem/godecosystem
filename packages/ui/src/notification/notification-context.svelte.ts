import { createContext } from 'svelte';
import { SvelteMap } from 'svelte/reactivity';

export type NotificationStatus = 'success' | 'info' | 'warning' | 'error';
export type NotificationOptions = { id?: string; source?: string };
export type Notification = {
	id: string;
	message: string;
	status: NotificationStatus;
	source?: string;
};

export class Notifications {
	readonly #entries = new SvelteMap<string, Notification>();

	get items(): ReadonlyMap<string, Notification> {
		return this.#entries;
	}

	#add(status: NotificationStatus, message: string, options?: NotificationOptions): string {
		const id = options?.id ?? crypto.randomUUID();
		this.#entries.set(id, { id, message, status, source: options?.source });
		return id;
	}

	success = (message: string, options?: NotificationOptions): string =>
		this.#add('success', message, options);
	info = (message: string, options?: NotificationOptions): string =>
		this.#add('info', message, options);
	warning = (message: string, options?: NotificationOptions): string =>
		this.#add('warning', message, options);
	error = (message: string, options?: NotificationOptions): string =>
		this.#add('error', message, options);

	remove = (id: string): void => {
		this.#entries.delete(id);
	};

	removeAll = (): void => {
		this.#entries.clear();
	};
}

const [getNotifications, set] = createContext<Notifications>();

export { getNotifications };

export function setNotifications(): Notifications {
	return set(new Notifications());
}
