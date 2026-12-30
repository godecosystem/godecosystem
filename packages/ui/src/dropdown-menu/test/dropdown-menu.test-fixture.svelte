<script lang="ts">
	import {
		DropdownMenuContent,
		DropdownMenuFooter,
		DropdownMenuHeader,
		DropdownMenuItem,
		DropdownMenuLink,
		DropdownMenuRoot,
		DropdownMenuSub,
		DropdownMenuSubContent,
		DropdownMenuSubTrigger,
		DropdownMenuTrigger
	} from '@repo/ui/dropdown-menu';
</script>

<DropdownMenuRoot>
	<DropdownMenuTrigger>Open actions</DropdownMenuTrigger>
	<DropdownMenuContent class="max-h-32" data-testid="menu-content">
		<DropdownMenuHeader>Actions</DropdownMenuHeader>
		<DropdownMenuItem>Rename</DropdownMenuItem>
		<DropdownMenuLink href="https://example.com" target="_blank" rel="noopener noreferrer">
			External link
		</DropdownMenuLink>
		<DropdownMenuSub>
			<DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
			<DropdownMenuSubContent data-testid="submenu-content">
				<DropdownMenuItem>Duplicate</DropdownMenuItem>
			</DropdownMenuSubContent>
		</DropdownMenuSub>
		<DropdownMenuFooter>
			<DropdownMenuItem>Delete</DropdownMenuItem>
		</DropdownMenuFooter>
	</DropdownMenuContent>
</DropdownMenuRoot>
