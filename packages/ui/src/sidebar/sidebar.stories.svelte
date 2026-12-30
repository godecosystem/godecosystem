<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { Content as CollapsibleContent } from '../collapsible';
	import {
		Sidebar,
		SidebarContainer,
		SidebarContent,
		SidebarFooter,
		SidebarGroup,
		SidebarGroupLabel,
		SidebarHeader,
		SidebarMenu,
		SidebarMenuButton,
		SidebarMenuItem,
		SidebarProvider,
		SidebarScroller,
		SidebarTrigger
	} from './';

	const demoItems = Array.from({ length: 12 }, (_, index) => index + 1);

	const { Story } = defineMeta({
		title: 'UI/Sidebar',
		component: SidebarProvider,
		tags: ['autodocs']
	});
</script>

<Story name="default">
	<SidebarProvider>
		<div class="flex gap-4 overflow-hidden rounded-lg border" style="height: 300px;">
			<Sidebar class="h-full">
				<SidebarScroller>
					<SidebarContainer>
						<SidebarContent>
							<SidebarMenu>
								<SidebarMenuItem>
									<SidebarMenuButton>Home</SidebarMenuButton>
								</SidebarMenuItem>
								<SidebarMenuItem>
									<SidebarMenuButton>About</SidebarMenuButton>
								</SidebarMenuItem>
								<SidebarMenuItem>
									<SidebarMenuButton>Contact</SidebarMenuButton>
								</SidebarMenuItem>
							</SidebarMenu>
						</SidebarContent>
					</SidebarContainer>
				</SidebarScroller>
			</Sidebar>
			<div class="flex flex-1 flex-col gap-4 p-4">
				<SidebarTrigger />
				<p class="text-muted-foreground text-sm">Main content area</p>
			</div>
		</div>
	</SidebarProvider>
</Story>

<Story name="collapsible-group">
	<SidebarProvider>
		<Sidebar>
			<SidebarContent>
				<SidebarGroup collapsible>
					<SidebarGroupLabel hasActive>Documents</SidebarGroupLabel>
					<CollapsibleContent>
						<SidebarMenu disableCollapsible>
							<SidebarMenuItem>
								<SidebarMenuButton>Resumes</SidebarMenuButton>
								<SidebarMenu disableCollapsible class="ml-5 border-l pl-3">
									<SidebarMenuItem>
										<SidebarMenuButton>Templates</SidebarMenuButton>
									</SidebarMenuItem>
								</SidebarMenu>
							</SidebarMenuItem>
							<SidebarMenuItem>
								<SidebarMenuButton>CVs</SidebarMenuButton>
								<SidebarMenu disableCollapsible class="ml-5 border-l pl-3">
									<SidebarMenuItem>
										<SidebarMenuButton>Templates</SidebarMenuButton>
									</SidebarMenuItem>
								</SidebarMenu>
							</SidebarMenuItem>
						</SidebarMenu>
					</CollapsibleContent>
				</SidebarGroup>
			</SidebarContent>
		</Sidebar>
	</SidebarProvider>
</Story>

<Story name="scroller">
	<SidebarProvider>
		<div class="flex gap-4 overflow-hidden rounded-lg border" style="height: 240px;">
			<Sidebar class="h-full">
				<SidebarScroller>
					<SidebarContainer>
						<SidebarHeader>Sticky header</SidebarHeader>
						<SidebarContent>
							<SidebarMenu>
								{#each demoItems as item (item)}
									<SidebarMenuItem>
										<SidebarMenuButton>Item {item}</SidebarMenuButton>
									</SidebarMenuItem>
								{/each}
							</SidebarMenu>
						</SidebarContent>
						<SidebarFooter>Sticky footer</SidebarFooter>
					</SidebarContainer>
				</SidebarScroller>
			</Sidebar>
			<div class="flex flex-1 items-center p-4">
				<p class="text-muted-foreground text-sm">
					The scroller provides the scroll viewport; the sidebar header and footer remain
					sticky.
				</p>
			</div>
		</div>
	</SidebarProvider>
</Story>

<Story name="trigger-states">
	<SidebarProvider>
		<div class="flex items-center gap-4 p-4">
			<SidebarTrigger />
			<SidebarTrigger disabled />
			<p class="text-muted-foreground text-sm">
				Hover or focus the trigger for its tooltip. The disabled trigger cannot toggle the
				sidebar.
			</p>
		</div>
	</SidebarProvider>
</Story>

<Story name="app-managed-shortcut">
	<SidebarProvider keyboardShortcuts={false}>
		<div class="flex items-center gap-4 p-4">
			<SidebarTrigger />
			<p class="text-muted-foreground text-sm">
				The app owns keyboard shortcut registration for this sidebar.
			</p>
		</div>
	</SidebarProvider>
</Story>

<Story name="custom-trigger">
	<SidebarProvider>
		<SidebarTrigger variant="outline" size="icon-sm">
			{#snippet tooltipContent({ open })}
				{open ? 'Collapse Sidebar' : 'Expand Sidebar'}
			{/snippet}
		</SidebarTrigger>
		<SidebarTrigger variant="outline" size="sm">
			{#snippet trigger({ props, open })}
				<button type="button" {...props}>{open ? 'Collapse' : 'Expand'}</button>
			{/snippet}
		</SidebarTrigger>
	</SidebarProvider>
</Story>

<Story name="section-variants">
	<SidebarProvider>
		<div class="flex gap-4 overflow-hidden rounded-lg border" style="height: 300px;">
			<Sidebar>
				<SidebarHeader variant="background">Background header</SidebarHeader>
				<SidebarContent>
					<SidebarMenu>
						<SidebarMenuItem>
							<SidebarMenuButton>Sidebar content</SidebarMenuButton>
						</SidebarMenuItem>
					</SidebarMenu>
				</SidebarContent>
				<SidebarFooter variant="card">Card footer</SidebarFooter>
			</Sidebar>
			<Sidebar>
				<SidebarHeader variant="card">Card header</SidebarHeader>
				<SidebarContent>
					<SidebarMenu>
						<SidebarMenuItem>
							<SidebarMenuButton>Sidebar content</SidebarMenuButton>
						</SidebarMenuItem>
					</SidebarMenu>
				</SidebarContent>
				<SidebarFooter variant="background">Background footer</SidebarFooter>
			</Sidebar>
		</div>
	</SidebarProvider>
</Story>

<Story name="custom-section-elements">
	<SidebarProvider>
		<div class="flex gap-4 overflow-hidden rounded-lg border" style="height: 300px;">
			<Sidebar>
				<SidebarContainer>
					<SidebarHeader>
						{#snippet child({ props, children })}
							<nav {...props} aria-label="Overview navigation">
								{@render children?.()}
							</nav>
						{/snippet}
						<SidebarMenu>
							<SidebarMenuItem>
								<SidebarMenuButton>Overview</SidebarMenuButton>
							</SidebarMenuItem>
						</SidebarMenu>
					</SidebarHeader>
					<SidebarContent>
						{#snippet child({ props, children })}
							<nav {...props} aria-label="Main navigation">
								{@render children?.()}
							</nav>
						{/snippet}
						<SidebarMenu>
							<SidebarMenuItem>
								<SidebarMenuButton>Home</SidebarMenuButton>
							</SidebarMenuItem>
						</SidebarMenu>
					</SidebarContent>
					<SidebarFooter>
						{#snippet child({ props, children })}
							<nav {...props} aria-label="Settings navigation">
								{@render children?.()}
							</nav>
						{/snippet}
						<SidebarMenu>
							<SidebarMenuItem>
								<SidebarMenuButton>Settings</SidebarMenuButton>
							</SidebarMenuItem>
						</SidebarMenu>
					</SidebarFooter>
				</SidebarContainer>
			</Sidebar>
		</div>
	</SidebarProvider>
</Story>
