<script module lang="ts">
	import ScanEyeIcon from '@lucide/svelte/icons/scan-eye';
	import ShieldIcon from '@lucide/svelte/icons/shield';
	import UserIcon from '@lucide/svelte/icons/user';
	import { defineMeta } from '@storybook/svelte-vite';

	import Button from '../button';
	import {
		DropdownMenuCheckboxItem,
		DropdownMenuContent,
		DropdownMenuFooter,
		DropdownMenuGroup,
		DropdownMenuHeader,
		DropdownMenuItem,
		DropdownMenuLabel,
		DropdownMenuLink,
		DropdownMenuRoot,
		DropdownMenuSeparator,
		DropdownMenuSub,
		DropdownMenuSubContent,
		DropdownMenuSubTrigger,
		DropdownMenuTrigger
	} from './';

	const demoItems = Array.from({ length: 30 }, (_, index) => index + 1);

	const { Story } = defineMeta({
		title: 'UI/DropdownMenu',
		component: DropdownMenuRoot,
		tags: ['autodocs']
	});
</script>

<Story name="default" asChild>
	<DropdownMenuRoot>
		<DropdownMenuTrigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline">Open Menu</Button>
			{/snippet}
		</DropdownMenuTrigger>
		<DropdownMenuContent>
			<DropdownMenuLabel>Actions</DropdownMenuLabel>
			<DropdownMenuSeparator />
			<DropdownMenuItem>Edit</DropdownMenuItem>
			<DropdownMenuItem>Duplicate</DropdownMenuItem>
			<DropdownMenuSeparator />
			<DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
		</DropdownMenuContent>
	</DropdownMenuRoot>
</Story>

<Story name="Item options" asChild>
	<DropdownMenuRoot>
		<DropdownMenuTrigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline">Open item options</Button>
			{/snippet}
		</DropdownMenuTrigger>
		<DropdownMenuContent>
			<DropdownMenuGroup>
				<DropdownMenuLabel>Preferences</DropdownMenuLabel>
				<DropdownMenuCheckboxItem checked>Show hidden items</DropdownMenuCheckboxItem>
				<DropdownMenuSeparator />
				<DropdownMenuLink href="#settings">Settings</DropdownMenuLink>
				<DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
			</DropdownMenuGroup>
		</DropdownMenuContent>
	</DropdownMenuRoot>
</Story>

<Story name="Custom content" asChild>
	<DropdownMenuRoot>
		<DropdownMenuTrigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline">Open Custom Menu</Button>
			{/snippet}
		</DropdownMenuTrigger>
		<DropdownMenuContent class="w-56">
			{#snippet child({ props, wrapperProps, open })}
				<div {...wrapperProps}>
					<div {...props} data-custom-open={open}>
						<DropdownMenuItem>Edit</DropdownMenuItem>
						<DropdownMenuSub>
							<DropdownMenuSubTrigger>More actions</DropdownMenuSubTrigger>
							<DropdownMenuSubContent>
								{#snippet child({ props, wrapperProps, open })}
									<div {...wrapperProps}>
										<div {...props} data-custom-open={open}>
											<DropdownMenuItem>Duplicate</DropdownMenuItem>
										</div>
									</div>
								{/snippet}
							</DropdownMenuSubContent>
						</DropdownMenuSub>
					</div>
				</div>
			{/snippet}
		</DropdownMenuContent>
	</DropdownMenuRoot>
</Story>

<Story name="Submenu" asChild>
	<DropdownMenuRoot>
		<DropdownMenuTrigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline"><UserIcon /> Account</Button>
			{/snippet}
		</DropdownMenuTrigger>
		<DropdownMenuContent class="w-56">
			<DropdownMenuLabel>Account</DropdownMenuLabel>
			<DropdownMenuSeparator />
			<DropdownMenuSub>
				<DropdownMenuSubTrigger><ScanEyeIcon /> Emulate role</DropdownMenuSubTrigger>
				<DropdownMenuSubContent>
					<DropdownMenuItem><UserIcon /> User</DropdownMenuItem>
					<DropdownMenuItem><ShieldIcon /> Admin</DropdownMenuItem>
				</DropdownMenuSubContent>
			</DropdownMenuSub>
		</DropdownMenuContent>
	</DropdownMenuRoot>
</Story>

<Story name="Header and footer" asChild>
	<DropdownMenuRoot>
		<DropdownMenuTrigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline">Open Menu</Button>
			{/snippet}
		</DropdownMenuTrigger>
		<DropdownMenuContent class="max-h-72 w-64">
			<DropdownMenuHeader>
				<DropdownMenuLabel>Account actions</DropdownMenuLabel>
			</DropdownMenuHeader>
			{#each demoItems as item (item)}
				<DropdownMenuItem closeOnSelect={false}>Action {item}</DropdownMenuItem>
			{/each}
			<DropdownMenuFooter>
				<DropdownMenuSeparator />
				<DropdownMenuItem variant="destructive">Sign out</DropdownMenuItem>
			</DropdownMenuFooter>
		</DropdownMenuContent>
	</DropdownMenuRoot>
</Story>

<Story name="Scrolling submenu" asChild>
	<DropdownMenuRoot>
		<DropdownMenuTrigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline">Open Submenu</Button>
			{/snippet}
		</DropdownMenuTrigger>
		<DropdownMenuContent>
			<DropdownMenuSub>
				<DropdownMenuSubTrigger>More actions</DropdownMenuSubTrigger>
				<DropdownMenuSubContent class="max-h-64 w-56">
					<DropdownMenuHeader>
						<DropdownMenuLabel>Submenu actions</DropdownMenuLabel>
					</DropdownMenuHeader>
					{#each demoItems as item (item)}
						<DropdownMenuItem closeOnSelect={false}>Sub action {item}</DropdownMenuItem>
					{/each}
					<DropdownMenuFooter>
						<DropdownMenuSeparator />
						<DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
					</DropdownMenuFooter>
				</DropdownMenuSubContent>
			</DropdownMenuSub>
		</DropdownMenuContent>
	</DropdownMenuRoot>
</Story>
