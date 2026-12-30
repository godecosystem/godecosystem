<script lang="ts">
	import { Footer } from '#lib/client/components/footer/index.js';
	import { Header } from '#lib/client/components/header/index.js';

	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<Header />

<div class="flex grow flex-col">
	{@render children()}
</div>

<Footer />
