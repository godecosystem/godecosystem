<script lang="ts">
	import { CalendarDate, type DateValue } from '@internationalized/date';
	import * as Calendar from '@repo/ui/calendar';
	import { type ComponentProps, untrack } from 'svelte';

	type Props = Omit<
		ComponentProps<typeof Calendar.Root>,
		'type' | 'value' | 'placeholder' | 'children' | 'onValueChange'
	> & {
		multiple?: boolean;
		customDays?: boolean;
		customLayout?: boolean;
		initialPlaceholder?: DateValue;
	};

	let {
		multiple = false,
		customDays = false,
		customLayout = false,
		initialPlaceholder = new CalendarDate(2026, 11, 15),
		...restProps
	}: Props = $props();
	let placeholder = $state(untrack(() => initialPlaceholder));
	let single = $state<DateValue>();
	let dates = $state<DateValue[]>([]);
</script>

{#if multiple}
	<Calendar.Root {...restProps} type="multiple" bind:value={dates} bind:placeholder />
	<output aria-label="Selected dates">{dates.map((date) => date.toString()).join(',')}</output>
{:else if customLayout}
	<Calendar.Root {...restProps} type="single" bind:value={single} bind:placeholder>
		{#snippet children({ months })}
			<p>Custom layout: {months.length} months</p>
		{/snippet}
	</Calendar.Root>
	<output aria-label="Selected date">{single?.toString() ?? ''}</output>
{:else if customDays}
	<Calendar.Root {...restProps} type="single" bind:value={single} bind:placeholder>
		{#snippet day({ day })}
			<Calendar.Day>{day.day} event</Calendar.Day>
		{/snippet}
	</Calendar.Root>
	<output aria-label="Selected date">{single?.toString() ?? ''}</output>
{:else}
	<Calendar.Root {...restProps} type="single" bind:value={single} bind:placeholder />
	<output aria-label="Selected date">{single?.toString() ?? ''}</output>
{/if}
<output aria-label="Displayed date">{placeholder.toString()}</output>
