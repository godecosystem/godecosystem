<script lang="ts">
	import { SidebarContent, SidebarFooter, SidebarHeader } from '../index';
</script>

<SidebarHeader id="overview" class="custom-header">
	{#snippet child({ props, children })}
		<nav {...props} aria-label="Overview navigation">
			{@render children?.()}
		</nav>
	{/snippet}
	<span>Overview links</span>
</SidebarHeader>

<SidebarContent id="main" class="custom-content">
	{#snippet child({ props, children })}
		<nav {...props} aria-label="Main navigation">
			{@render children?.()}
		</nav>
	{/snippet}
	<span>Main links</span>
</SidebarContent>

<SidebarFooter id="settings" class="custom-footer">
	{#snippet child({ props, children })}
		<nav {...props} aria-label="Settings navigation">
			{@render children?.()}
		</nav>
	{/snippet}
	<span>Settings links</span>
</SidebarFooter>
