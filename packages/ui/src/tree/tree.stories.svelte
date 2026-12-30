<script module lang="ts">
	import Braces from '@lucide/svelte/icons/braces';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import File from '@lucide/svelte/icons/file';
	import FileCode from '@lucide/svelte/icons/file-code';
	import FileText from '@lucide/svelte/icons/file-text';
	import Folder from '@lucide/svelte/icons/folder';
	import FolderOpen from '@lucide/svelte/icons/folder-open';
	import Image from '@lucide/svelte/icons/image';
	import Minus from '@lucide/svelte/icons/minus';
	import Palette from '@lucide/svelte/icons/palette';
	import Plus from '@lucide/svelte/icons/plus';
	import SquareArrowOutUpRight from '@lucide/svelte/icons/square-arrow-out-up-right';
	import { defineMeta } from '@storybook/svelte-vite';
	import type { Snippet } from 'svelte';

	import { Checkbox } from '../checkbox';
	import * as Tree from './';
	import { Root as TreeRoot } from './';

	type Entry = { id: string; name: string; children?: Entry[] };

	const entries: Entry[] = [
		{
			id: 'src',
			name: 'Source',
			children: [
				{
					id: 'components',
					name: 'Components',
					children: [
						{ id: 'button', name: 'button.svelte' },
						{ id: 'tree', name: 'tree.svelte' }
					]
				},
				{ id: 'app', name: 'app.html' }
			]
		},
		{ id: 'readme', name: 'README.md' },
		{ id: 'package', name: 'package.json' }
	];

	const fileSystem: Entry[] = [
		{
			id: 'project',
			name: 'my-svelte-app',
			children: [
				{
					id: 'project/src',
					name: 'src',
					children: [
						{
							id: 'project/src/lib',
							name: 'lib',
							children: [
								{
									id: 'project/src/lib/components',
									name: 'components',
									children: [
										{
											id: 'project/src/lib/components/button.svelte',
											name: 'button.svelte'
										},
										{
											id: 'project/src/lib/components/card.svelte',
											name: 'card.svelte'
										}
									]
								},
								{
									id: 'project/src/lib/data',
									name: 'data',
									children: [
										{
											id: 'project/src/lib/data/settings.json',
											name: 'settings.json'
										},
										{
											id: 'project/src/lib/data/users.json',
											name: 'users.json'
										}
									]
								},
								{ id: 'project/src/lib/utils.ts', name: 'utils.ts' }
							]
						},
						{
							id: 'project/src/routes',
							name: 'routes',
							children: [
								{ id: 'project/src/routes/+layout.svelte', name: '+layout.svelte' },
								{ id: 'project/src/routes/+page.svelte', name: '+page.svelte' },
								{
									id: 'project/src/routes/+page.server.ts',
									name: '+page.server.ts'
								}
							]
						},
						{ id: 'project/src/app.css', name: 'app.css' },
						{ id: 'project/src/app.html', name: 'app.html' }
					]
				},
				{
					id: 'project/static',
					name: 'static',
					children: [
						{ id: 'project/static/logo.svg', name: 'logo.svg' },
						{ id: 'project/static/avatar.png', name: 'avatar.png' }
					]
				},
				{
					id: 'project/tests',
					name: 'tests',
					children: [
						{ id: 'project/tests/utils.test.ts', name: 'utils.test.ts' },
						{ id: 'project/tests/fixtures.json', name: 'fixtures.json' }
					]
				},
				{ id: 'project/.gitignore', name: '.gitignore' },
				{ id: 'project/bun.lock', name: 'bun.lock' },
				{ id: 'project/package.json', name: 'package.json' },
				{ id: 'project/tsconfig.json', name: 'tsconfig.json' },
				{ id: 'project/svelte.config.js', name: 'svelte.config.js' },
				{ id: 'project/README.md', name: 'README.md' }
			]
		}
	];

	const fileIcons: Record<string, typeof File> = {
		json: Braces,
		svelte: FileCode,
		ts: FileCode,
		js: FileCode,
		html: FileCode,
		css: Palette,
		md: FileText,
		txt: FileText,
		svg: Image,
		png: Image,
		jpg: Image
	};

	function getFileIcon(name: string) {
		const extension = name.split('.').at(-1)?.toLowerCase() ?? '';
		return fileIcons[extension] ?? File;
	}

	const { Story } = defineMeta({
		title: 'UI/Tree',
		component: TreeRoot,
		tags: ['autodocs'],
		argTypes: {
			selection: { control: 'select', options: ['none', 'single', 'multiple'] }
		}
	});
</script>

<script lang="ts">
	let lastOpened = $state('None');
	let selected = $state<string[]>([]);
	let examplesOpen = $state(true);
	let expanded = $state<Tree.TreeExpandedState>({ src: true, components: false });
	const roles = ['Engineer', 'Senior engineer', 'Staff engineer'];
	let includedRoles = $state<string[]>(['Engineer']);
</script>

{#snippet FolderIcon(open: boolean)}
	{#if open}
		<FolderOpen />
	{:else}
		<Folder />
	{/if}
{/snippet}

{#snippet FileIcon(name: string)}
	{@const Icon = getFileIcon(name)}
	<Icon aria-hidden="true" />
{/snippet}

{#snippet renderEntries(
	items: Entry[],
	borders = false,
	animate = true,
	borderClass: string | undefined = undefined,
	fileIcon: Snippet<[string]> | undefined = undefined
)}
	{#each items as entry (entry.id)}
		{#if entry.children}
			<Tree.Group id={entry.id} open>
				<Tree.GroupTrigger>
					{#snippet children({ open })}
						<ChevronRight
							class="transition-transform group-data-[state=open]/tree-trigger:rotate-90"
						/>
						{@render FolderIcon(open)}
						<span>{entry.name}</span>
					{/snippet}
				</Tree.GroupTrigger>
				<Tree.GroupContent {animate}>
					{#if borders}
						<Tree.Border class={borderClass} />
					{/if}
					{@render renderEntries(entry.children, borders, animate, borderClass, fileIcon)}
				</Tree.GroupContent>
			</Tree.Group>
		{:else}
			<Tree.Item value={entry.id}>
				<Tree.Button class="gap-2" onclick={() => (lastOpened = entry.name)}>
					{#if fileIcon}
						{@render fileIcon(entry.name)}
					{:else}
						<File />
					{/if}
					<span>{entry.name}</span>
				</Tree.Button>
			</Tree.Item>
		{/if}
	{/each}
{/snippet}

<Story
	name="Default"
	args={{ 'aria-label': 'Project files', class: 'w-80 border rounded-md shadow p-4 bg-card' }}
>
	{@render renderEntries(entries)}
</Story>

<Story name="Borders" args={{ 'aria-label': 'Project files', class: 'w-80' }}>
	{@render renderEntries(entries, true)}
</Story>

<Story
	name="Custom Border Colors"
	args={{ 'aria-label': 'Project files', class: 'w-80', selection: 'multiple' }}
>
	{@render renderEntries(
		entries,
		true,
		true,
		'[li:has(>[data-slot=tree-group-trigger]:where([aria-expanded=true]):hover)>ul>&]:border-success [ul:has(>li>[data-slot=tree-group-trigger]:where([aria-expanded=false]):hover)>&]:border-success [ul:has(>li>[data-slot=tree-button]:hover)>&]:border-success [ul:has(>li>[data-slot=tree-button][aria-selected=true])>&]:border-warning'
	)}
</Story>

<Story name="Custom Icons and Indentation">
	{#snippet template()}
		<Tree.Root
			aria-label="Examples"
			class="w-80 [--tree-icon-size:1.25rem] [--tree-indent:1.5rem]"
		>
			<Tree.Group id="examples" bind:open={examplesOpen}>
				<Tree.GroupTrigger>
					{#if examplesOpen}
						<Minus />
						<FolderOpen />
					{:else}
						<Plus />
						<Folder />
					{/if}
					<span>Examples</span>
				</Tree.GroupTrigger>
				<Tree.GroupContent>
					<Tree.Border class="border-primary border-dashed" />
					<Tree.Item>
						<Tree.Button>
							<File />
							<span>Anything can go here</span>
						</Tree.Button>
					</Tree.Item>
				</Tree.GroupContent>
			</Tree.Group>
		</Tree.Root>
	{/snippet}
</Story>

<Story name="Single Selection" args={{ selection: 'single' }}>
	{#snippet template(args)}
		<Tree.Root {...args} aria-label="Select a file" bind:selected class="w-80">
			{@render renderEntries(entries)}
		</Tree.Root>
		<p class="text-muted-foreground mt-4 text-sm">Selected: {selected.join(', ') || 'None'}</p>
	{/snippet}
</Story>

<Story name="Multiple Selection" args={{ selection: 'multiple' }}>
	{#snippet template(args)}
		<Tree.Root {...args} aria-label="Select files" bind:selected class="w-80">
			{@render renderEntries(entries, true)}
		</Tree.Root>
		<p class="text-muted-foreground mt-4 text-sm">
			Ctrl/Cmd-click toggles; Shift-click selects a range. Selected: {selected.join(', ') ||
				'None'}
		</p>
	{/snippet}
</Story>

<Story name="Data Driven Actions">
	{#snippet template()}
		<Tree.Root aria-label="Open a file" class="w-80">
			{@render renderEntries(entries)}
		</Tree.Root>
		<p aria-live="polite" class="text-muted-foreground mt-4 text-sm">
			Last opened: {lastOpened}
		</p>
	{/snippet}
</Story>

<Story name="File System">
	{#snippet template()}
		<Tree.Root aria-label="Application files" selection="single" class="w-96 max-w-full">
			{@render renderEntries(fileSystem, true, true, undefined, FileIcon)}
		</Tree.Root>
		<p aria-live="polite" class="text-muted-foreground mt-4 text-sm">
			Last opened: {lastOpened}
		</p>
	{/snippet}
</Story>

<Story name="Controlled Expansion">
	{#snippet template()}
		<Tree.Root aria-label="Saved expansion" bind:expanded class="w-80">
			{@render renderEntries(entries)}
		</Tree.Root>
		<p class="text-muted-foreground mt-4 text-sm">Expanded: {JSON.stringify(expanded)}</p>
		<button
			class="mt-2 text-sm underline"
			onclick={() => (expanded = { src: true, components: false })}
		>
			Reset expansion
		</button>
	{/snippet}
</Story>

<Story name="Without Animation" args={{ 'aria-label': 'Project files', class: 'w-80' }}>
	{@render renderEntries(entries, false, false)}
</Story>

<Story
	name="Custom Animation"
	args={{ 'aria-label': 'Project files', class: 'w-80 [--tree-leaf-offset:0px]' }}
>
	<Tree.Group id="custom">
		<Tree.GroupTrigger>Custom animation</Tree.GroupTrigger>
		<Tree.GroupContent
			animationClass="data-[state=open]:animate-in data-[state=open]:fade-in data-[state=closed]:animate-out data-[state=closed]:fade-out"
			style="--tw-animation-duration: 200ms"
		>
			<Tree.Item><Tree.Button>File</Tree.Button></Tree.Item>
		</Tree.GroupContent>
	</Tree.Group>
</Story>

<Story
	name="Disabled"
	args={{ 'aria-label': 'Unavailable files', class: 'w-80 [--tree-leaf-offset:0px]' }}
>
	<Tree.Group id="unavailable" disabled>
		<Tree.GroupTrigger><Folder />Unavailable folder</Tree.GroupTrigger>
		<Tree.GroupContent>
			<Tree.Item><Tree.Button>Unavailable child</Tree.Button></Tree.Item>
		</Tree.GroupContent>
	</Tree.Group>
	<Tree.Item disabled>
		<Tree.Button><File />Unavailable file</Tree.Button>
	</Tree.Item>
	<Tree.Item>
		<Tree.Button><File />Available file</Tree.Button>
	</Tree.Item>
</Story>

<Story name="Right to Left" args={{ 'aria-label': 'Project files', dir: 'rtl', class: 'w-80' }}>
	{@render renderEntries(entries, true)}
</Story>

<Story name="Row Controls">
	{#snippet template()}
		<Tree.Root aria-label="Resume content" class="w-96 max-w-full">
			<Tree.Group id="acme" open>
				<Tree.GroupTrigger aria-label="Acme">
					{#snippet child({ props })}
						<div {...props}>
							<ChevronRight class="group-data-[state=open]/tree-trigger:rotate-90" />
							<Tree.Control>
								{#snippet child({ props })}
									<Checkbox
										{...props}
										aria-label="Include Acme"
										checked={includedRoles.length === roles.length}
										indeterminate={includedRoles.length > 0 &&
											includedRoles.length < roles.length}
										onCheckedChange={(checked) =>
											(includedRoles = checked ? [...roles] : [])}
									/>
								{/snippet}
							</Tree.Control>
							<span class="flex-1 truncate">Acme</span>
							<Tree.Control>
								{#snippet child({ props })}
									<button
										{...props}
										type="button"
										aria-label="Open Acme"
										class="hover:text-foreground rounded-sm"
										onclick={() => (lastOpened = 'Acme')}
									>
										<SquareArrowOutUpRight class="size-4" aria-hidden="true" />
									</button>
								{/snippet}
							</Tree.Control>
						</div>
					{/snippet}
				</Tree.GroupTrigger>
				<Tree.GroupContent>
					<Tree.Border />
					{#each roles as role (role)}
						<Tree.Item>
							<Tree.Button aria-label={role}>
								{#snippet child({ props })}
									<div {...props}>
										<Tree.Control>
											{#snippet child({ props })}
												<Checkbox
													{...props}
													aria-label={`Include ${role}`}
													checked={includedRoles.includes(role)}
													onCheckedChange={(checked) =>
														(includedRoles = checked
															? [...includedRoles, role]
															: includedRoles.filter(
																	(item) => item !== role
																))}
												/>
											{/snippet}
										</Tree.Control>
										<span class="truncate">{role}</span>
									</div>
								{/snippet}
							</Tree.Button>
						</Tree.Item>
					{/each}
				</Tree.GroupContent>
			</Tree.Group>
		</Tree.Root>
		<p aria-live="polite" class="text-muted-foreground mt-4 text-sm">
			Included: {includedRoles.join(', ') || 'none'}. Last opened: {lastOpened}
		</p>
	{/snippet}
</Story>
