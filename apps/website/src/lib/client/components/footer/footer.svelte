<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Button } from '@repo/ui/button';
	import { SearchDialogTriggerMobile } from '@repo/ui/search-dialog';
	import * as Tooltip from '@repo/ui/tooltip';

	import ThemeToggle from '#lib/client/components/theme-toggle-button/theme-toggle-button.svelte';
	import { getLucideIcon, getRouteContext } from '#lib/client/contexts/route-context.svelte.js';
	import { appConfig } from '#lib/shared/config/app/app.config.js';
	import type { SidebarItem } from '#lib/shared/route-data/index.js';

	import LogoLink from '../logo/logo-link.svelte';

	const routeContext = getRouteContext();
	const headerNavigationItems: SidebarItem[] = $derived(page.data.headerNavigationItems);
	const docNavigation = $derived(
		headerNavigationItems.find(
			(item): item is Extract<SidebarItem, { type: 'section' }> =>
				item.type === 'section' && item.title === 'Documentation'
		)
	);

	const socialLinks = Object.values(appConfig.links ?? {}).filter(
		(link) => link.href && link.text && link.icon
	);
</script>

<footer class="bg-card border-t">
	<div class="container flex flex-col gap-3 px-3 py-6">
		<div class="flex flex-wrap items-center gap-2">
			<LogoLink class="mr-auto" />
			<SearchDialogTriggerMobile />
			<ThemeToggle />
		</div>
		<div class="grid grid-cols-[repeat(auto-fit,minmax(min(264px,100%),1fr))] gap-4">
			{#each routeContext.getAllGroups() as group (group.title)}
				{@const routes =
					group.title === 'Documentation'
						? (docNavigation?.items.flatMap((item) =>
								item.type === 'route' ? [item.route] : []
							) ?? [])
						: group.routes.filter((route) => route.path || !route.href.includes('['))}
				<div class="flex flex-col border-t p-2">
					<div class="flex items-center justify-between gap-4 font-medium">
						<div class="flex items-center gap-2 p-2 text-sm">
							{#if group.icon}
								<group.icon class="size-4 shrink-0" />
							{/if}
							{group.title}
						</div>
						{#if group.href}
							<Button
								href={group.href ? resolve(group.href.slice(1)) : undefined}
								variant="link"
								size="default"
								class="text-muted-foreground p-2"
							>
								{#if routeContext.isActiveRoute(group.href)}
									<div class="bg-primary size-1.5 rounded-full"></div>
								{/if}
								View All
							</Button>
						{/if}
					</div>
					<div class={['grid', routes.length > 4 ? 'grid-flow-col grid-rows-4' : '']}>
						{#each routes as route (route.path ?? route.href)}
							{@const Icon =
								typeof route.icon === 'string'
									? getLucideIcon(route.icon)
									: route.icon}
							<Button
								variant="link"
								class="w-fit justify-start p-2"
								href={route.path ?? resolve(route.href.slice(1))}
							>
								{#if routeContext.isActiveRoute(route.path ?? route.href)}
									<div class="bg-primary size-1.5 rounded-full"></div>
								{/if}
								{#if Icon}<Icon class="size-4 shrink-0" />{/if}
								{route.title}
							</Button>
						{/each}
					</div>
				</div>
			{/each}
		</div>

		{#if appConfig.contact}
			<nav
				aria-label="Contact information"
				class="flex flex-wrap items-center gap-1 gap-y-1 border-t pt-3"
			>
				{#each Object.entries(appConfig.contact) as [key, contact] (key)}
					{@const href = contact.href}
					<Button
						{href}
						target={href && /^https?:\/\//i.test(href) ? '_blank' : undefined}
						rel="noopener noreferrer"
						variant="link"
						size="default"
					>
						{#if contact.icon}
							<contact.icon />
						{/if}
						{contact.text}
					</Button>
				{/each}
			</nav>
		{/if}

		<div class="flex items-center gap-3">
			{#if socialLinks.length > 0}
				<!-- eslint-disable svelte/no-navigation-without-resolve -->
				<nav aria-label="Social media" class="flex items-center gap-2">
					{#each socialLinks as link (link.text)}
						<Tooltip.Root>
							<Tooltip.Trigger
								class="group size-9 rounded-sm p-2 transition-all active:translate-y-px [&_svg]:size-full"
							>
								{#snippet child({ props }: { props: Record<string, unknown> })}
									<a
										{...props}
										href={link.href}
										aria-label={link.text}
										target="_blank"
										rel="noopener noreferrer"
									>
										<link.icon
											class="text-muted-foreground group-hover:text-foreground group-focus-visible:text-foreground size-full transition-colors [--social-icon-color:currentColor] **:transition-colors group-hover:[--social-icon-color:initial] group-focus-visible:[--social-icon-color:initial]"
										/>
									</a>
								{/snippet}
							</Tooltip.Trigger>
							<Tooltip.Content>{link.text}</Tooltip.Content>
						</Tooltip.Root>
					{/each}
				</nav>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			{/if}

			<p class="text-muted-foreground ml-auto text-sm">
				&copy; {new Date().getFullYear()}
				{appConfig.name}. All rights reserved.
			</p>
		</div>
	</div>
</footer>
