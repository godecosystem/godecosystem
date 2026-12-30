<script lang="ts">
	import InfoIcon from '@lucide/svelte/icons/info';
	import { Button } from '@repo/ui/button';
	import * as Popover from '@repo/ui/popover';
	import type { Snippet } from 'svelte';

	type Props = {
		property: string;
		type: Snippet;
		typeDetails?: Snippet;
		description: Snippet;
		defaultValue: Snippet;
	};

	let { property, type, typeDetails, description, defaultValue }: Props = $props();
</script>

<tr>
	<th
		scope="row"
		class="border-border border-b py-3 pr-2 text-left align-top font-normal wrap-break-word [&_code]:wrap-anywhere [&_code]:whitespace-normal"
	>
		<div class="flex min-w-0 items-center justify-between gap-2">
			<code
				class="bg-muted text-foreground rounded-sm px-2 py-1 font-mono text-xs font-semibold"
			>
				{property}
			</code>
			<Popover.Root>
				<Popover.Trigger
					class="data-[state=open]:text-foreground @min-[40rem]/props-table:hidden noscript:hidden"
					aria-label="{property} details"
				>
					{#snippet child({ props })}
						<Button {...props} variant="ghost" size="icon-sm">
							<InfoIcon aria-hidden="true" />
						</Button>
					{/snippet}
				</Popover.Trigger>
				<Popover.Content
					role="dialog"
					aria-label="Property details"
					class="w-[min(24rem,calc(100vw-2rem))] wrap-anywhere [&_code]:wrap-anywhere [&_code]:whitespace-normal"
				>
					<code
						class="bg-muted text-foreground rounded0sm w-fit px-2 py-1 font-mono text-xs font-semibold"
						>{property}</code
					>
					<dl>
						<dt class="mt-3 font-semibold">Type</dt>
						<dd class="m-0">
							{#if typeDetails}
								{@render typeDetails()}
							{:else}
								{@render type()}
							{/if}
						</dd>
						<dt class="mt-3 font-semibold">Description</dt>
						<dd class="m-0">{@render description()}</dd>
						<dt class="mt-3 font-semibold">Default</dt>
						<dd class="m-0">{@render defaultValue()}</dd>
					</dl>
				</Popover.Content>
			</Popover.Root>
		</div>
	</th>
	<td
		class="border-border hidden border-b py-3 pr-2 text-left align-top font-normal break-words wrap-anywhere @min-[40rem]/props-table:table-cell [&_code]:wrap-anywhere [&_code]:whitespace-normal [@media(scripting:none)]:table-cell"
		>{@render type()}</td
	>
	<td
		class="border-border hidden border-b py-3 pr-2 text-left align-top font-normal break-words wrap-anywhere @min-[40rem]/props-table:table-cell [&_code]:wrap-anywhere [&_code]:whitespace-normal [@media(scripting:none)]:table-cell"
		>{@render description()}</td
	>
	<td
		class="border-border hidden border-b py-3 pr-2 text-left align-top font-normal break-words wrap-anywhere @min-[40rem]/props-table:table-cell [&_code]:wrap-anywhere [&_code]:whitespace-normal [@media(scripting:none)]:table-cell"
		>{@render defaultValue()}</td
	>
</tr>
