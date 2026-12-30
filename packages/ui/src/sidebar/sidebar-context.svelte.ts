import { createContext } from 'svelte';

const SIDEBAR_KEYBOARD_SHORTCUT = '\\';

export type SidebarProps = {
	getOpen: () => boolean;
	setOpen: (open: boolean) => void;
	isCollapsible: () => boolean;
	getKeyboardShortcuts: () => boolean;
};

class Sidebar {
	readonly #getOpen: SidebarProps['getOpen'];
	readonly #setOpen: SidebarProps['setOpen'];
	readonly #isCollapsible: SidebarProps['isCollapsible'];
	readonly #getKeyboardShortcuts: SidebarProps['getKeyboardShortcuts'];

	constructor(props: SidebarProps) {
		this.#getOpen = props.getOpen;
		this.#setOpen = props.setOpen;
		this.#isCollapsible = props.isCollapsible;
		this.#getKeyboardShortcuts = props.getKeyboardShortcuts;

		$effect(() => {
			if (
				!this.#isCollapsible() ||
				!this.#getKeyboardShortcuts() ||
				typeof window === 'undefined'
			)
				return;

			window.addEventListener('keydown', this.#handleShortcutKeydown);
			return () => window.removeEventListener('keydown', this.#handleShortcutKeydown);
		});
	}

	get open(): boolean {
		return this.#getOpen();
	}

	set open(value: boolean) {
		this.#setOpen(value);
	}

	toggle = () => {
		if (this.#isCollapsible()) this.open = !this.open;
	};

	readonly #handleShortcutKeydown = (e: KeyboardEvent) => {
		if (
			!e.defaultPrevented &&
			this.#isCollapsible() &&
			e.key === SIDEBAR_KEYBOARD_SHORTCUT &&
			(e.metaKey || e.ctrlKey) &&
			!e.altKey &&
			!e.shiftKey
		) {
			e.preventDefault();
			this.toggle();
		}
	};
}

const [getSidebar, set] = createContext<Sidebar>();

export { getSidebar };

export function setSidebar(props: SidebarProps) {
	return set(new Sidebar(props));
}
