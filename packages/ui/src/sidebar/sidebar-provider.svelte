<script lang="ts">
	import type { Snippet } from 'svelte';

	import { setSidebar } from './sidebar-context.svelte';

	type Props = {
		open?: boolean;
		storageKey?: string;
		storage?: 'localStorage' | 'cookie' | false;
		collapsible?: boolean;
		keyboardShortcuts?: boolean;
		children?: Snippet;
	};

	let {
		open = $bindable(true),
		storageKey,
		storage = false,
		collapsible = true,
		keyboardShortcuts = true,
		children
	}: Props = $props();

	$effect.pre(() => {
		if (typeof window === 'undefined' || !storageKey || !storage) return;

		const storedValue =
			storage === 'localStorage'
				? window.localStorage.getItem(storageKey)
				: document.cookie
						.split(';')
						.map((cookie) => cookie.trim())
						.find((cookie) => cookie.startsWith(`${encodeURIComponent(storageKey)}=`))
						?.slice(encodeURIComponent(storageKey).length + 1);
		if (storedValue === 'true' || storedValue === 'false') {
			open = storedValue === 'true';
		}
	});

	function persistOpen(value: boolean) {
		if (typeof window === 'undefined' || !storageKey || !storage) return;

		if (storage === 'localStorage') {
			window.localStorage.setItem(storageKey, String(value));
			return;
		}

		const secure = window.location.protocol === 'https:' ? '; Secure' : '';
		document.cookie = `${encodeURIComponent(storageKey)}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
	}

	setSidebar({
		getOpen: () => open,
		isCollapsible: () => collapsible,
		getKeyboardShortcuts: () => keyboardShortcuts,
		setOpen: (value: boolean) => {
			open = value;
			persistOpen(value);
		}
	});
</script>

{@render children?.()}
