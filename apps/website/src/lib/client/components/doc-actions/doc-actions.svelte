<script lang="ts">
	import ArrowUpRightIcon from "@lucide/svelte/icons/arrow-up-right";
	import CheckIcon from "@lucide/svelte/icons/check";
	import ChevronDownIcon from "@lucide/svelte/icons/chevron-down";
	import CopyIcon from "@lucide/svelte/icons/copy";
	import type { LucideIcon } from "@lucide/svelte";
	import { Button } from "@repo/ui/button";
	import { ButtonGroup } from "@repo/ui/button-group";
	import * as Dropdown from "@repo/ui/dropdown-menu";
	import { onDestroy, onMount } from "svelte";

	import ChatgptIcon from "#lib/client/components/icons/chatgpt-icon.svelte";
	import ClaudeIcon from "#lib/client/components/icons/claude-icon.svelte";
	import GithubIcon from "#lib/client/components/icons/github-icon.svelte";
	import MarkdownIcon from "#lib/client/components/icons/markdown-icon.svelte";
	import { appConfig } from "#lib/shared/config/app/app.config.js";

	type Props = {
		github: string;
		title: string;
		pagePath: string;
		markdownPath: string;
		source: string;
	};

	type Action = {
		icon: LucideIcon;
		title: string;
		description: string;
	} & (
		| { href: string; external?: boolean; onclick?: never }
		| { href?: never; external?: never; onclick: () => void }
	);

	let { github, title, pagePath, markdownPath, source }: Props = $props();

	let copied = $state(false);
	let copyError = $state(false);
	let copyTimeout: ReturnType<typeof setTimeout> | undefined;
	let origin = $state(appConfig.origin);
	const pageUrl = $derived(new URL(pagePath, origin).href);
	const prompt = $derived(
		encodeURIComponent(`Read ${pageUrl} and answer questions about it.`),
	);
	const actions: Action[] = $derived([
		{
			icon: CopyIcon,
			title: "Copy Page",
			description: "Copy page as Markdown for LLMs",
			onclick: copyPage,
		},
		{
			icon: MarkdownIcon,
			title: "View as Markdown",
			description: "View this page as plain text",
			href: markdownPath,
		},
		{
			icon: ChatgptIcon,
			title: "Open in ChatGPT",
			description: "Search with this page URL",
			href: `https://chatgpt.com/?q=${prompt}`,
			external: true,
		},
		{
			icon: ClaudeIcon,
			title: "Open in Claude",
			description: "Search with this page URL",
			href: `https://claude.ai/new?q=${prompt}`,
			external: true,
		},
	]);

	onMount(() => {
		origin = window.location.origin;
	});

	onDestroy(() => {
		if (copyTimeout) clearTimeout(copyTimeout);
	});

	async function copyPage() {
		copyError = false;
		try {
			await navigator.clipboard.writeText(source);
			copied = true;
			if (copyTimeout) clearTimeout(copyTimeout);
			copyTimeout = setTimeout(() => (copied = false), 3000);
		} catch (error) {
			console.error("Failed to copy page to clipboard", error);
			copied = false;
			copyError = true;
		}
	}
</script>

{#snippet itemContent(
	Icon: LucideIcon,
	itemTitle: string,
	href: string | undefined,
	description: string,
)}
	<span
		class="rounded-md border p-2 text-muted-foreground group-data-highlighted/dropdown-menu-item:text-foreground"
	>
		<Icon />
	</span>
	<span class="flex flex-col items-start">
		<span class="flex items-center gap-1">
			{itemTitle}
			{#if href}<ArrowUpRightIcon />{/if}
		</span>
		<span class="text-muted-foreground text-xs font-normal">
			{description}
		</span>
	</span>
{/snippet}

<div class="mt-2 flex flex-wrap items-center gap-2">
	<Button href={github} variant="outline">
		<GithubIcon />
		View {title} on GitHub
	</Button>
	<ButtonGroup aria-label="Page actions">
		<Button variant="outline" onclick={copyPage}>
			{#if copied}<CheckIcon />{:else}<CopyIcon />{/if}
			{copied ? "Copied!" : "Copy Page"}
		</Button>
		<Dropdown.Root>
			<Dropdown.Trigger>
				{#snippet child({ props })}
					<Button
						{...props}
						variant="outline"
						size="icon"
						aria-label="More page actions"
					>
						<ChevronDownIcon />
					</Button>
				{/snippet}
			</Dropdown.Trigger>
			<Dropdown.Content
				align="center"
				class="p-1 max-w-[calc(100vw-2rem)]"
			>
				{#each actions as action (action.title)}
					{#if action.href}
						<Dropdown.Link
							href={action.href}
							target={action.external ? "_blank" : undefined}
							rel={action.external
								? "noopener noreferrer"
								: undefined}
						>
							{@render itemContent(
								action.icon,
								action.title,
								action.href,
								action.description,
							)}
						</Dropdown.Link>
					{:else}
						<Dropdown.Item onclick={action.onclick}>
							{@render itemContent(
								action.icon,
								action.title,
								action.href,
								action.description,
							)}
						</Dropdown.Item>
					{/if}
				{/each}
			</Dropdown.Content>
		</Dropdown.Root>
	</ButtonGroup>
	{#if copyError}
		<p role="alert" class="text-destructive w-full text-xs">
			Could not copy. Check clipboard permissions and copy manually.
		</p>
	{/if}
</div>
