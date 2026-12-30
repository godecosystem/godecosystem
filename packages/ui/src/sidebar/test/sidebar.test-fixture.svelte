<script lang="ts">
	import { CollapsibleContent } from '../../collapsible';
	import { TooltipProvider } from '../../tooltip';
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
	} from '../index';

	type Props = {
		storage?: 'localStorage' | 'cookie' | false;
		storageKey?: string;
		collapsible?: boolean;
		keyboardShortcuts?: boolean;
	};

	let {
		storage = false,
		storageKey,
		collapsible = true,
		keyboardShortcuts = true
	}: Props = $props();
</script>

<TooltipProvider>
	<SidebarProvider {storage} {storageKey} {collapsible} {keyboardShortcuts}>
		<Sidebar class="border-l-4" side="right">
			<SidebarScroller>
				<SidebarContainer>
					<SidebarHeader variant="card">Header</SidebarHeader>
					<SidebarContent>
						<SidebarGroup collapsible>
							<SidebarGroupLabel class={['pb-4', 'custom-label']} hasActive>
								Navigation
							</SidebarGroupLabel>
							<SidebarMenu>
								<SidebarMenuItem>
									<SidebarMenuButton isActive>Home</SidebarMenuButton>
								</SidebarMenuItem>
								<SidebarMenuItem>
									<SidebarMenuButton href="/about">About</SidebarMenuButton>
								</SidebarMenuItem>
							</SidebarMenu>
						</SidebarGroup>
						<SidebarGroup collapsible>
							<SidebarGroupLabel>Documents</SidebarGroupLabel>
							<CollapsibleContent>
								<SidebarMenu disableCollapsible data-testid="single-menu">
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
					<SidebarFooter variant="background">Footer</SidebarFooter>
				</SidebarContainer>
			</SidebarScroller>
		</Sidebar>
		<SidebarTrigger />
	</SidebarProvider>
</TooltipProvider>
