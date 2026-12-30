<script lang="ts">
	import * as Breadcrumb from '@repo/ui/breadcrumb';
</script>

<Breadcrumb.Root aria-label="Location">
	<Breadcrumb.List>
		<Breadcrumb.Item><Breadcrumb.Link href="/home">Home</Breadcrumb.Link></Breadcrumb.Item>
		<Breadcrumb.Separator>/</Breadcrumb.Separator>
		<Breadcrumb.Item><Breadcrumb.Ellipsis /></Breadcrumb.Item>
		<Breadcrumb.Separator />
		<Breadcrumb.Item><Breadcrumb.Page>Current</Breadcrumb.Page></Breadcrumb.Item>
	</Breadcrumb.List>
</Breadcrumb.Root>
