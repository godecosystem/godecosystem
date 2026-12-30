<script lang="ts">
	import {
		Sidebar,
		SidebarContent,
		SidebarGroup,
		SidebarGroupLabel,
		SidebarMenu,
		SidebarMenuButton,
		SidebarMenuItem,
		SidebarProvider
	} from '../index';
</script>

<SidebarProvider>
	<Sidebar>
		<SidebarContent>
			<SidebarGroupLabel>Ungrouped</SidebarGroupLabel>
			<SidebarMenu>
				<SidebarMenuItem><SidebarMenuButton>Home</SidebarMenuButton></SidebarMenuItem>
			</SidebarMenu>
			<SidebarGroup>
				<SidebarGroupLabel>Static group</SidebarGroupLabel>
				<SidebarMenu>
					<SidebarMenuItem><SidebarMenuButton>About</SidebarMenuButton></SidebarMenuItem>
				</SidebarMenu>
			</SidebarGroup>
		</SidebarContent>
	</Sidebar>
</SidebarProvider>

<SidebarGroupLabel>Standalone label</SidebarGroupLabel>
<SidebarMenu>
	<li>Standalone item</li>
</SidebarMenu>
