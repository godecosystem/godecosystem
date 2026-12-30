<script lang="ts" generics="Href extends string = string">
	import { Dialog as DialogPrimitive } from 'bits-ui';
	import { untrack } from 'svelte';

	import * as Dialog from '../dialog';
	import {
		type GroupInputData,
		type Search,
		type SearchOptions,
		setSearch
	} from './search-dialog-context.svelte';

	type Props = Omit<DialogPrimitive.RootProps, 'onOpenChange'> &
		SearchOptions & {
			onOpenChange?: (open: boolean) => void;
			groups?: GroupInputData<NoInfer<Href>>[];
			onInit?: (ctx: Search<Href>) => void;
			keyboardShortcuts?: boolean;
		};

	let {
		open = $bindable(false),
		groups = [],
		keyboardShortcuts = true,
		stripContent,
		onInit = () => {},
		children,
		...restProps
	}: Props = $props();

	const search = setSearch<Href>({
		getOpen: () => open,
		setOpen: (value) => (open = value),
		getGroups: () => groups,
		stripContent: untrack(() => stripContent)
	});

	$effect(() => {
		onInit(search);
	});

	$effect(() => {
		if (!keyboardShortcuts || typeof window === 'undefined') return;

		const handleKeydown = search.handleShortcutKeydown;
		window.addEventListener('keydown', handleKeydown);
		return () => window.removeEventListener('keydown', handleKeydown);
	});
</script>

<Dialog.Root bind:open {...restProps}>
	{@render children?.()}
</Dialog.Root>
