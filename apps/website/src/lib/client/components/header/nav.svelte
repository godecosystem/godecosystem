<script lang="ts">
	import { onNavigate } from "$app/navigation";
	import { resolve } from "$app/paths";
	import { page } from "$app/state";
	import MenuIcon from "@lucide/svelte/icons/menu";
	import { Button } from "@repo/ui/button";
	import * as NavigationMenu from "@repo/ui/navigation-menu";
	import * as SearchDialog from "@repo/ui/search-dialog";
	import { Separator } from "@repo/ui/separator";
	import * as Sheet from "@repo/ui/sheet";
	import * as Sidebar from "@repo/ui/sidebar";

	import { LogoLink } from "#lib/client/components/logo/index.js";
	import MobileSidebarItem from "#lib/client/components/mobile-sidebar-item/mobile-sidebar-item.svelte";
	import { ThemeToggleButton } from "#lib/client/components/theme-toggle-button/index.ts";
	import { getMobileSidebarState } from "#lib/client/contexts/mobile-sidebar-context.svelte.js";
	import { getLucideIcon } from "#lib/client/contexts/route-context.svelte.js";
	import type {
		RoutePath,
		SidebarItem,
	} from "#lib/shared/route-data/index.js";

	let mobileMenuOpen = $state(false);
	const mobileSidebarState = getMobileSidebarState();
	const activePath = $derived(
		page.route.id?.replace(/\/\([^/]+\)/g, "") || "/",
	);

	function isActive(href: RoutePath, path?: string): boolean {
		return path
			? page.url.pathname.replace(/\/$/, "") === path.replace(/\/$/, "")
			: activePath === href;
	}

	onNavigate(() => {
		mobileMenuOpen = false;
	});
</script>

{#snippet sectionContent(section: Extract<SidebarItem, { type: "section" }>)}
	<ul
		class={[
			"grid gap-2 p-2",
			section.items.length > 1 ? "grid-cols-2" : "",
		]}
	>
		{#each section.items as item (item)}
			{#if item.type === "route"}
				{@const Icon = getLucideIcon(item.route.icon)}
				<li>
					<NavigationMenu.ContentLink
						href={item.route.path ??
							resolve(item.route.href.slice(1))}
						active={isActive(item.route.href, item.route.path)}
						class="flex-col items-start gap-1 h-full"
					>
						<div class="flex items-center gap-2 font-medium">
							{#if Icon}
								<Icon
									class="size-3.5 shrink-0"
									aria-hidden="true"
								/>
							{/if}
							{item.route.title}
						</div>
						{#if item.route.description}
							<p class="text-muted-foreground line-clamp-2">
								{item.route.description}
							</p>
						{/if}
					</NavigationMenu.ContentLink>
				</li>
			{:else}
				{@const Icon = getLucideIcon(item.icon)}
				<li class="col-span-full">
					<div class="flex items-center gap-2 px-2 font-medium">
						{#if Icon}
							<Icon class="size-4 shrink-0" aria-hidden="true" />
						{/if}
						{item.title}
					</div>
					{@render sectionContent(item)}
				</li>
			{/if}
		{/each}
		{#if section.landingRoute}
			{@const Icon = getLucideIcon(section.icon)}
			{#if section.items.length > 0}
				<li class="col-span-full" role="presentation"><Separator /></li>
			{/if}
			<li class="col-span-full">
				<NavigationMenu.ContentLink
					href={resolve(section.landingRoute.href.slice(1))}
					active={isActive(section.landingRoute.href)}
					class="font-medium"
				>
					{#if Icon}
						<Icon class="size-4 shrink-0" aria-hidden="true" />
					{/if}
					View All {section.title}
				</NavigationMenu.ContentLink>
			</li>
		{/if}
	</ul>
{/snippet}

<nav
	class="h-header-height container flex items-center justify-between gap-3 px-3"
>
	<div class="flex items-center justify-start gap-3">
		<LogoLink showText={true} textClass="hidden lg:block" />

		<NavigationMenu.Root
			aria-label="Main navigation"
			class="hidden md:block"
			viewport={true}
			anchor="list"
		>
			<NavigationMenu.List>
				{#each page.data.headerNavigationItems as item (item)}
					{@const Icon = getLucideIcon(
						item.type === "route" ? item.route.icon : item.icon,
					)}
					<NavigationMenu.Item>
						{#if item.type === "route"}
							<NavigationMenu.Link
								href={item.route.path ??
									resolve(item.route.href.slice(1))}
								active={isActive(
									item.route.href,
									item.route.path,
								)}
								class="gap-2"
							>
								{#if Icon}
									<Icon
										class="size-4 shrink-0"
										aria-hidden="true"
									/>
								{/if}
								{item.route.title}
							</NavigationMenu.Link>
						{:else}
							<NavigationMenu.Trigger>
								{#if Icon}
									<Icon
										class="size-4 shrink-0"
										aria-hidden="true"
									/>
								{/if}
								{item.title}
							</NavigationMenu.Trigger>
							<NavigationMenu.Content class="w-lg">
								{@render sectionContent(item)}
							</NavigationMenu.Content>
						{/if}
					</NavigationMenu.Item>
				{/each}
			</NavigationMenu.List>
		</NavigationMenu.Root>
	</div>
	<div class="flex items-center justify-end gap-3">
		<SearchDialog.DesktopTrigger class="hidden h-9 w-72 xl:flex" />
		<SearchDialog.MobileTrigger class="xl:hidden" />
		<ThemeToggleButton />
		<Button
			variant="ghost"
			size="icon"
			class="md:hidden"
			onclick={() => (mobileMenuOpen = true)}
		>
			<MenuIcon />
			<span class="sr-only">Open navigation</span>
		</Button>
	</div>
</nav>

<Sheet.Root bind:open={mobileMenuOpen}>
	<Sheet.Content side="right">
		<Sidebar.Header class="bg-card flex-row gap-4 border-b p-3">
			<LogoLink showText={false} />

			<div class="ml-auto flex items-center gap-1">
				<SearchDialog.MobileTrigger
					onclick={() => (mobileMenuOpen = false)}
				/>
				<ThemeToggleButton />
				<Separator orientation="vertical" class="mx-1 h-6" />
				<Sheet.Close />
			</div>
		</Sidebar.Header>
		<Sidebar.Content class="gap-3">
			<Sidebar.Group>
				<Sidebar.Menu class="gap-3">
					{#each page.data.mobileSidebarItems as item (item)}
						<MobileSidebarItem
							{item}
							openStates={mobileSidebarState}
						/>
					{/each}
				</Sidebar.Menu>
			</Sidebar.Group>
		</Sidebar.Content>
		<Sidebar.Footer />
	</Sheet.Content>
</Sheet.Root>
