<script lang="ts">
	import Provider from '../notification-provider.svelte';
	import Consumer from './notification-ssr-consumer.test-fixture.svelte';

	type Props = { message: string };
	let { message }: Props = $props();
</script>

<Provider><Consumer {message} /></Provider>
