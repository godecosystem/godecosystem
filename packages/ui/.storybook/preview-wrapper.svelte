<script module lang="ts">
	import { mount, unmount } from 'svelte';

	import { Toaster } from '../src/sonner';

	const toasterProps = $state<{ theme: 'light' | 'dark' }>({ theme: 'light' });
	let toaster: ReturnType<typeof mount> | undefined;
	let wrapperCount = 0;
</script>

<script lang="ts">
	import { onMount, type Snippet } from 'svelte';

	import { TooltipProvider } from '../src/tooltip';

	let {
		children,
		mode
	}: {
		children: Snippet;
		mode: 'light' | 'dark';
	} = $props();

	$effect(() => {
		toasterProps.theme = mode;
	});

	onMount(() => {
		toasterProps.theme = mode;
		wrapperCount += 1;
		toaster ??= mount(Toaster, { target: document.body, props: toasterProps });

		return () => {
			wrapperCount -= 1;
			if (wrapperCount === 0 && toaster) {
				void unmount(toaster);
				toaster = undefined;
			}
		};
	});
</script>

<TooltipProvider>
	{@render children()}
</TooltipProvider>
