import { createContext } from 'svelte';
import type { SvelteMap } from 'svelte/reactivity';

export const [getMobileSidebarState, setMobileSidebarState] =
	createContext<SvelteMap<string, boolean>>();
