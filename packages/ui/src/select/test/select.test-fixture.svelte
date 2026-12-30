<script lang="ts">
	import * as Select from '@repo/ui/select';

	let single = $state('');
	let multiple = $state<string[]>([]);
	let triggerRef = $state<HTMLButtonElement | null>(null);
	let scrollerRef = $state<HTMLElement | null>(null);
</script>

<Select.Root type="single" bind:value={single}>
	<Select.Trigger bind:ref={triggerRef} aria-label="Fruit" size="sm" variant="secondary">
		<Select.Value placeholder="Choose" />
	</Select.Trigger>
	<Select.Content>
		<Select.Item value="apple" label="Apple" />
		<Select.Separator />
		<Select.Item value="pear" label="Pear" />
	</Select.Content>
</Select.Root>
<output data-testid="single">{single}</output>
<output data-testid="trigger-ref">{triggerRef?.getAttribute('aria-label')}</output>

<Select.Root type="multiple" bind:value={multiple}>
	<Select.Trigger aria-label="Fruits"><Select.Value placeholder="Choose" /></Select.Trigger>
	<Select.Content>
		<Select.Item value="apple" label="Apple" />
		<Select.Item value="pear" label="Pear" />
	</Select.Content>
</Select.Root>
<output data-testid="multiple">{multiple.join(',')}</output>

<Select.Root type="single" disabled>
	<Select.Trigger aria-label="Disabled fruit"
		><Select.Value placeholder="Choose" /></Select.Trigger
	>
</Select.Root>

<Select.Root type="single">
	<Select.Trigger aria-label="Custom fruit"><Select.Value placeholder="Choose" /></Select.Trigger>
	<Select.Container>
		{#snippet children(scroll)}
			<Select.Scroller
				bind:ref={scrollerRef}
				class="custom-scroller"
				data-testid="custom-scroller"
			>
				<Select.Header>
					<div>Custom header</div>
					<Select.ScrollUpButton data-testid="always-up" />
					{#if scroll.canScrollUp}
						<div data-testid="up-wrapper"><Select.ScrollUpButton /></div>
					{/if}
				</Select.Header>
				<div><Select.Item value="pear" label="Pear" /></div>
				<Select.Footer>
					{#if scroll.canScrollDown}
						<div data-testid="down-wrapper"><Select.ScrollDownButton /></div>
					{/if}
					<div>Custom footer</div>
				</Select.Footer>
			</Select.Scroller>
		{/snippet}
	</Select.Container>
</Select.Root>
<output data-testid="scroller-ref">{scrollerRef?.getAttribute('data-slot')}</output>
