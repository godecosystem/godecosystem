<script lang="ts">
	import "./docs.css";

	import { goto } from "$app/navigation";
	import { resolve } from "$app/paths";
	import { page } from "$app/state";
	import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
	import CircleArrowUpIcon from "@lucide/svelte/icons/circle-arrow-up";
	import MenuIcon from "@lucide/svelte/icons/menu";
	import TableOfContentsIcon from "@lucide/svelte/icons/table-of-contents";
	import { Button } from "@repo/ui/button";
	import * as Collapsible from "@repo/ui/collapsible";
	import { GradientFade } from "@repo/ui/gradient-fade";
	import { Separator } from "@repo/ui/separator";
	import * as Sheet from "@repo/ui/sheet";
	import * as Sidebar from "@repo/ui/sidebar";
	import * as TOC from "@repo/ui/table-of-contents";

	import { getHeaderContext } from "#lib/client/components/header/index.js";
	import { getLucideIcon } from "#lib/client/contexts/route-context.svelte.js";

	import type { LayoutProps } from "./$types";

	let { children, data }: LayoutProps = $props();
	const header = getHeaderContext();
	let toc = $state<TOC.TOCContext>();

	let mobileMenuOpen = $state(false);
	let docsHeaderHeight = $state(0);
</script>

{#snippet mainSidebarContent()}
	<Sidebar.Content>
		{#snippet child({ props })}
			<nav {...props} aria-label="Documentation">
				{#each data.tab.groups as group (group.title)}
					<Sidebar.Group
						collapsible={group.showTitle && group.collapsible}
					>
						{#if group.showTitle}
							{@const GroupIcon = getLucideIcon(group.icon)}
							<Sidebar.GroupLabel>
								{#if GroupIcon}<GroupIcon />{/if}
								{group.title}
							</Sidebar.GroupLabel>
						{/if}
						<Sidebar.Menu>
							{#each group.pages as doc (doc.slug)}
								{@const PageIcon = getLucideIcon(doc.icon)}
								<Sidebar.MenuItem>
									<Sidebar.MenuButton
										href={resolve("/(app)/docs/[...slug]", {
											slug: [data.tab.slug, doc.slug]
												.filter(Boolean)
												.join("/"),
										})}
										isActive={page.params.slug ===
											[data.tab.slug, doc.slug]
												.filter(Boolean)
												.join("/")}
										aria-current={page.params.slug ===
										[data.tab.slug, doc.slug]
											.filter(Boolean)
											.join("/")
											? "page"
											: undefined}
									>
										{#if PageIcon}<PageIcon />{/if}
										{doc.title}
									</Sidebar.MenuButton>
								</Sidebar.MenuItem>
							{/each}
						</Sidebar.Menu>
					</Sidebar.Group>
				{/each}
			</nav>
		{/snippet}
	</Sidebar.Content>
{/snippet}

<div
	bind:clientHeight={docsHeaderHeight}
	class="hidden lg:block bg-background sticky top-header-total z-20 border-b [border-bottom-width:var(--spacing-docs-header-border)]"
>
	<nav
		aria-label="Addon documentation"
		class="container flex h-docs-header-height items-center gap-3 overflow-x-auto px-3"
	>
		{#each data.tabs as tab (tab.slug)}
			{@const Icon = getLucideIcon(tab.icon)}
			<a
				href={resolve("/(app)/docs/[...slug]", { slug: tab.slug })}
				aria-current={data.tab.slug === tab.slug
					? "location"
					: undefined}
				class="hover:text-foreground flex h-full shrink-0 items-center gap-2 border-b-2 px-2 text-sm font-medium transition-colors {data
					.tab.slug === tab.slug
					? 'border-primary text-foreground'
					: 'border-transparent text-muted-foreground'}"
			>
				{#if Icon}<Icon class="size-4" />{/if}
				{tab.title}
			</a>
		{/each}
	</nav>
</div>

<TOC.Provider
	observerOptions={{
		rootMargin: `-${header.headerHeight + docsHeaderHeight}px 0px -50% 0px`,
	}}
	replaceHash={(url) =>
		goto(url, { replace: true, reset: false, state: page.state })}
	onInit={(context) => (toc = context)}
>
	<div class="container flex grow">
		<Sidebar.Provider
			storage={false}
			collapsible={false}
			keyboardShortcuts={false}
			open={true}
		>
			<Sidebar.Root
				class="sticky top-combined-header-total hidden h-[calc(100dvh-var(--spacing-combined-header-total))] lg:block"
			>
				<Sidebar.Scroller>
					<Sidebar.Container>
						<Sidebar.Header />
						{@render mainSidebarContent()}
						<Sidebar.Footer />
					</Sidebar.Container>
				</Sidebar.Scroller>
			</Sidebar.Root>
		</Sidebar.Provider>

		<main class="bg-background min-w-0 grow">
			<div class="sticky top-combined-header-total z-10">
				<Collapsible.Root class="bg-background border-b xl:hidden">
					<div class="flex w-full items-center gap-1">
						<div class="flex items-center gap-2 pl-3 lg:hidden">
							<Button
								variant="ghost"
								size="icon"
								onclick={() => (mobileMenuOpen = true)}
							>
								<MenuIcon />
								<span class="sr-only">Open navigation</span>
							</Button>
							<Separator orientation="vertical" class="h-6" />
						</div>
						<Collapsible.Trigger
							class="group flex w-full items-center gap-3 p-3"
						>
							<TOC.RadialProgress />
							<div
								class="flex min-w-0 items-center gap-2 text-sm font-medium"
							>
								<div class="flex shrink-0 items-center gap-2">
									<span>{page.data.title}</span>
									<ChevronRightIcon class="size-4 shrink-0" />
								</div>
								{#if toc?.activeItem}
									<span class="truncate">
										{toc.activeItem.text}
									</span>
								{:else}
									<span
										class="bg-muted h-4 w-16 animate-pulse rounded"
									></span>
								{/if}
							</div>
							<ChevronRightIcon
								class="group-data-[state=open]:text-foreground text-muted-foreground group-hover:text-foreground ml-auto size-4 transition-[rotate,color] group-data-[state=open]:rotate-90"
							/>
						</Collapsible.Trigger>
					</div>
					<Collapsible.Content>
						<div
							class="relative max-h-[min(16rem,calc(100dvh-9rem))] scrollbar-thin overflow-y-auto border-t"
						>
							<GradientFade direction="bottom" />
							<div class="flex flex-col gap-6 px-6">
								<div>
									<h2
										class="flex items-center gap-2 text-sm font-medium"
									>
										<TableOfContentsIcon
											class="size-[1em] shrink-0"
										/>
										On This Page
									</h2>
								</div>
								<TOC.Nav>
									<TOC.List />
								</TOC.Nav>
							</div>
							<GradientFade direction="top" />
						</div>
					</Collapsible.Content>
				</Collapsible.Root>
				<GradientFade direction="bottom" class="block" />
			</div>
			{@render children?.()}
			<GradientFade direction="top" />
		</main>

		<Sidebar.Provider
			storage={false}
			collapsible={false}
			keyboardShortcuts={false}
			open={true}
		>
			<Sidebar.Root
				side="right"
				class="sticky top-combined-header-total hidden h-[calc(100dvh-var(--spacing-combined-header-total))] border-none xl:block"
			>
				<Sidebar.Scroller>
					<Sidebar.Container>
						<Sidebar.Header>
							{#if toc?.hasEntries}
								<h2
									class="flex items-center gap-2 pt-6 text-sm font-medium"
								>
									<TableOfContentsIcon
										class="size-[1em] shrink-0"
									/>
									On This Page
								</h2>
							{/if}
						</Sidebar.Header>
						<Sidebar.Content>
							{#if toc?.hasEntries}
								<TOC.Nav>
									<TOC.List />
								</TOC.Nav>
							{/if}
						</Sidebar.Content>
						<Sidebar.Footer>
							<Button
								variant="ghost"
								class="justify-start"
								onclick={() =>
									window.scrollTo({
										top: 0,
										behavior: "smooth",
									})}
							>
								<CircleArrowUpIcon />
								Back To Top
							</Button>
						</Sidebar.Footer>
					</Sidebar.Container>
				</Sidebar.Scroller>
			</Sidebar.Root>
		</Sidebar.Provider>
	</div>
</TOC.Provider>

<Sheet.Root bind:open={mobileMenuOpen}>
	<Sheet.Content side="left">
		<Sidebar.Header
			class="bg-card flex-row items-center justify-between gap-4 border-b p-3"
		>
			<div class="font-semibold">Documentation</div>
			<Sheet.Close />
		</Sidebar.Header>
		{@render mainSidebarContent()}
		<Sidebar.Footer />
	</Sheet.Content>
</Sheet.Root>
