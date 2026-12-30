<script lang="ts">
	import { Button } from '@repo/ui/button';

	let count = $state(0);
</script>

<Button onclick={() => count++}>Count: {count}</Button>
