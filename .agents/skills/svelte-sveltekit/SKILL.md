---
name: svelte-sveltekit
description: Use when creating, modifying, or reviewing Svelte components or SvelteKit routes and layouts.
---

# Svelte and SvelteKit Guide

Follow these conventions when working with Svelte components and SvelteKit routes and layouts.

## Component Placement

- Keep reusable application components under `apps/website/src/lib`, grouped by feature, rather than in SvelteKit route directories. Keep component tests near their subject where the existing test setup allows. Route and layout files may compose components and define local snippets.

## Script Structure and Props

- Every Svelte file must start with an instance `<script lang="ts">` block. When a module script is needed, place a `<script module lang="ts">` block before the instance script.
- In the instance script, put imports first, followed immediately by any local `Props` type declaration and the `$props()` declaration, then the remaining state, derived values, functions, and other logic.
- For locally defined or composed prop types, declare `type Props = { ... }` and destructure them using `let { ... }: Props = $props()`. Include typed snippets for children or other snippet props.
- When a prop type is already imported and used as-is, annotate `$props()` with it directly instead of adding a `Props` alias. This also applies to generic type applications such as `WithElementRef<HTMLAttributes<HTMLDivElement>>`.
- Components that accept no props do not need an empty `Props` type or an unused `$props()` declaration.

```svelte
<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		title: string;
		children?: Snippet;
	};

	let { title, children }: Props = $props();

	let open = $state(false);
</script>

<button type="button" aria-expanded={open} onclick={() => (open = !open)}>
	{open ? 'Close' : 'Open'}
	{title}
</button>
{#if open}
	{@render children?.()}
{/if}
```

## Reactivity and Context

- Use Svelte 5 runes for reactive state; do not introduce writable stores. Write simple, one-off expressions directly in markup; use `$derived` for more complex or reused computed values. Use `$effect` for side effects rather than deriving state.
- Use Svelte's `createContext` instead of directly importing `setContext` or `getContext`. Define each typed context in a dedicated `.svelte.ts` file and call its setter during provider initialization and its getter during descendant initialization.
- Preserve reactivity for provider-owned state by passing typed getter functions or getters that read the current value, not snapshots. Pass an explicit setter callback when consumers must update that state.
- Use a context class when it usefully encapsulates behavior; a typed object with getters can be simpler when a class adds no value. Do not copy reactive values into ordinary class fields and expect them to stay synchronized.

```typescript title="panel-context.svelte.ts"
import { createContext } from 'svelte';

type ContextProps = {
	getOpen: () => boolean;
	setOpen: (open: boolean) => void;
};

class PanelContext {
	readonly #getOpen: ContextProps['getOpen'];
	readonly #setOpen: ContextProps['setOpen'];

	constructor(props: ContextProps) {
		this.#getOpen = props.getOpen;
		this.#setOpen = props.setOpen;
	}

	get open(): boolean {
		return this.#getOpen();
	}

	set open(value: boolean) {
		this.#setOpen(value);
	}

	toggle = (): void => {
		this.open = !this.open;
	};
}

const [getPanelContext, setPanelContextValue] = createContext<PanelContext>();

export { getPanelContext };

export function setPanelContext(props: ContextProps): PanelContext {
	return setPanelContextValue(new PanelContext(props));
}
```

In the provider, closures keep the context connected to the provider's state:

```svelte
<script lang="ts">
	import { setPanelContext } from './panel-context.svelte';

	let open = $state(false);
	setPanelContext({
		getOpen: () => open,
		setOpen: (value) => (open = value)
	});
</script>
```

- A consumer can call `getPanelContext()` during initialization and read `context.open` in a reactive expression or call `context.toggle()` from an event handler. Both accessors depend on the provider's callbacks, so the state remains the single source of truth.
- Keep context APIs, props, callbacks, and snippets type-safe; avoid unnecessary casts and `any`.

## Styling and Accessibility

- Use semantic HTML and provide appropriate accessible names and states for interactive elements.
- Prefer Tailwind CSS or CSS over JavaScript when the browser can handle the behavior, such as respecting reduced-motion preferences with CSS.
- For shared UI work and application-screen composition, follow the [UI component skill](../ui-components/SKILL.md). Reuse applicable `@repo/ui` components before introducing hand-styled native controls.

## Verification

Run the relevant existing checks and tests, and verify that reactive context consumers update correctly and interactive elements remain accessible.
