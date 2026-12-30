<script lang="ts">
	import Nav from '#lib/client/components/header/nav.svelte';

	import { getHeaderContext } from './header-context.svelte.js';

	const headerContext = getHeaderContext();
</script>

<header
	class="bg-card pointer-events-auto sticky top-0 right-0 left-0 z-40 border-b [border-bottom-width:var(--spacing-header-border)]"
	{@attach headerContext.attachHeaderElement}
>
	<Nav />
</header>
