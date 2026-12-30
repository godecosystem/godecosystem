<script lang="ts">
	import { Provider } from '../index';
	import Consumer from './notification-consumer.test-fixture.svelte';
</script>

<Provider><Consumer name="First" /></Provider>
<Provider><Consumer name="Second" /></Provider>
