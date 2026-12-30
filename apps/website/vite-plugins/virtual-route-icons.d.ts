declare module 'virtual:route-icons' {
	import type { Component } from 'svelte';

	const icons: Partial<Record<string, Component>>;
	export default icons;
}
