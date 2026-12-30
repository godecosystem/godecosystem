<script lang="ts">
	import { Button } from '@repo/ui/button';
	import { toast, Toaster } from '@repo/ui/sonner';
</script>

<Toaster />
<Button onclick={() => toast('Changes saved')}>Show toast</Button>
