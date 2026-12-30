<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import {
		NavigationMenu,
		NavigationMenuContent,
		NavigationMenuContentLink,
		NavigationMenuItem,
		NavigationMenuLink,
		NavigationMenuList,
		NavigationMenuTrigger
	} from './';

	const { Story } = defineMeta({
		title: 'UI/NavigationMenu',
		component: NavigationMenu,
		tags: ['autodocs'],
		args: {
			anchor: 'trigger',
			side: 'bottom',
			sideOffset: 16,
			align: 'center',
			alignOffset: 0,
			collisionPadding: 8,
			arrowPadding: 8,
			showArrow: true
		},
		argTypes: {
			anchor: { control: 'select', options: ['trigger', 'list'] },
			side: { control: 'select', options: ['top', 'right', 'bottom', 'left'] },
			align: { control: 'select', options: ['start', 'center', 'end'] }
		}
	});
</script>

{#snippet menu(args: Record<string, unknown>)}
	<NavigationMenu {...args}>
		<NavigationMenuList>
			<NavigationMenuItem>
				<NavigationMenuTrigger>Products</NavigationMenuTrigger>
				<NavigationMenuContent>
					<div class="grid w-48 p-2">
						<NavigationMenuContentLink href="#">Product 1</NavigationMenuContentLink>
						<NavigationMenuContentLink href="#">Product 2</NavigationMenuContentLink>
					</div>
				</NavigationMenuContent>
			</NavigationMenuItem>
			<NavigationMenuItem>
				<NavigationMenuTrigger>Resources</NavigationMenuTrigger>
				<NavigationMenuContent class="w-lg">
					<ul class="grid grid-cols-2 gap-2 p-2">
						{#each ['Docs', 'Guides', 'Blog', 'Changelog'] as item (item)}
							<li>
								<NavigationMenuContentLink
									href="#"
									class="flex-col items-start gap-1"
								>
									<span class="font-medium">{item}</span>
									<span class="text-muted-foreground text-xs">
										A short description of {item.toLowerCase()}.
									</span>
								</NavigationMenuContentLink>
							</li>
						{/each}
					</ul>
				</NavigationMenuContent>
			</NavigationMenuItem>
			<NavigationMenuItem>
				<NavigationMenuLink href="#">About</NavigationMenuLink>
			</NavigationMenuItem>
		</NavigationMenuList>
	</NavigationMenu>
{/snippet}

<Story name="Default">
	{#snippet template(args)}
		<div class="flex h-80 justify-center">
			{@render menu(args)}
		</div>
	{/snippet}
</Story>

<Story name="Near Right Edge">
	{#snippet template(args)}
		<div class="flex h-80 justify-end">
			{@render menu(args)}
		</div>
	{/snippet}
</Story>

<Story name="Near Left Edge" args={{ align: 'end' }}>
	{#snippet template(args)}
		<div class="flex h-80 justify-start">
			{@render menu(args)}
		</div>
	{/snippet}
</Story>

<Story name="Anchored To List" args={{ anchor: 'list', align: 'center' }}>
	{#snippet template(args)}
		<div class="flex h-80 justify-center">
			{@render menu(args)}
		</div>
	{/snippet}
</Story>

<Story name="Tall Content">
	{#snippet template(args)}
		<div class="flex h-80 justify-center">
			<NavigationMenu {...args}>
				<NavigationMenuList>
					<NavigationMenuItem>
						<NavigationMenuTrigger>Changelog</NavigationMenuTrigger>
						<NavigationMenuContent class="w-64">
							<div class="grid p-2">
								{#each Array.from({ length: 30 }, (_, i) => i + 1) as release (release)}
									<NavigationMenuContentLink href="#">
										Release {release}
									</NavigationMenuContentLink>
								{/each}
							</div>
						</NavigationMenuContent>
					</NavigationMenuItem>
				</NavigationMenuList>
			</NavigationMenu>
		</div>
	{/snippet}
</Story>

<Story name="Large Arrow" args={{ arrowClasses: 'size-4' }}>
	{#snippet template(args)}
		<div class="flex h-80 justify-center">
			{@render menu(args)}
		</div>
	{/snippet}
</Story>
