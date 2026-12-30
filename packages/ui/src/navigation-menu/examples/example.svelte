<script lang="ts">
	import * as Menu from '@repo/ui/navigation-menu';
</script>

<Menu.Root aria-label="Main navigation">
	<Menu.List>
		<Menu.Item value="resources">
			<Menu.Trigger>Resources</Menu.Trigger>
			<Menu.Content>
				<Menu.ContentLink href="/guide">Getting started</Menu.ContentLink>
			</Menu.Content>
		</Menu.Item>
		<Menu.Item>
			<Menu.Link href="/about" active>About</Menu.Link>
		</Menu.Item>
	</Menu.List>
</Menu.Root>
