<script module lang="ts">
	import { CalendarDate, type DateValue, getLocalTimeZone, today } from '@internationalized/date';
	import { defineMeta } from '@storybook/svelte-vite';

	import { Button } from '../button';
	import { Input } from '../input';
	import { Label } from '../label';
	import * as Calendar from './';
	import RangeExample from './calendar-range-example.svelte';
	import CalendarRoot from './calendar.svelte';

	const november = new CalendarDate(2026, 11, 15);
	const { Story } = defineMeta({
		title: 'UI/Calendar',
		component: CalendarRoot,
		tags: ['autodocs'],
		args: { type: 'single', placeholder: november, class: 'border' },
		argTypes: {
			captionLayout: {
				control: 'select',
				options: ['label', 'dropdown', 'dropdown-months', 'dropdown-years']
			},
			numberOfMonths: { control: 'number' },
			locale: { control: 'text' },
			disabled: { control: 'boolean' },
			readonly: { control: 'boolean' }
		}
	});
</script>

<script lang="ts">
	let selected = $state<DateValue>();
	let presetDate = $state<DateValue>();
	let presetPlaceholder = $state<DateValue>(today(getLocalTimeZone()));
	let appointmentDate = $state<DateValue>(today(getLocalTimeZone()));
	let bookedDate = $state<DateValue>(november);
	const presets = [
		{ label: 'Today', days: 0 },
		{ label: 'Tomorrow', days: 1 },
		{ label: 'In 3 days', days: 3 },
		{ label: 'In a week', days: 7 },
		{ label: 'In 2 weeks', days: 14 }
	];
	const isBooked = (date: DateValue) =>
		date.compare(november.set({ day: 18 })) >= 0 &&
		date.compare(november.set({ day: 23 })) <= 0;
</script>

<Story name="Basic" />
<Story name="Range calendar">
	{#snippet template()}
		<RangeExample />
	{/snippet}
</Story>
<Story name="Presets">
	{#snippet template()}
		<div class="w-fit rounded-lg border p-3">
			<Calendar.Root
				type="single"
				bind:value={presetDate}
				bind:placeholder={presetPlaceholder}
				fixedWeeks
			/>
			<div class="flex max-w-72 flex-wrap gap-2 border-t pt-3">
				{#each presets as preset (preset.days)}
					<Button
						variant="outline"
						size="sm"
						onclick={() => {
							const date = today(getLocalTimeZone()).add({ days: preset.days });
							presetDate = date;
							presetPlaceholder = date;
						}}>{preset.label}</Button
					>
				{/each}
			</div>
			<output aria-label="Preset date" class="text-muted-foreground mt-2 block text-sm">
				{presetDate?.toString() ?? 'Select a date'}
			</output>
		</div>
	{/snippet}
</Story>
<Story name="Date and time picker">
	{#snippet template()}
		<div class="w-fit space-y-3 rounded-lg border p-3">
			<Calendar.Root type="single" bind:value={appointmentDate} />
			<div class="grid grid-cols-2 gap-3 border-t pt-3">
				<div class="space-y-1">
					<Label for="calendar-start-time">Start time</Label>
					<Input id="calendar-start-time" type="time" value="10:30" />
				</div>
				<div class="space-y-1">
					<Label for="calendar-end-time">End time</Label>
					<Input id="calendar-end-time" type="time" value="12:30" />
				</div>
			</div>
		</div>
	{/snippet}
</Story>
<Story name="Booked dates">
	{#snippet template()}
		<div class="w-fit space-y-2">
			<Calendar.Root
				type="single"
				bind:value={bookedDate}
				isDateDisabled={isBooked}
				class="rounded-lg border"
			/>
			<p class="text-muted-foreground text-sm">
				November 18–23, 2026 are booked and cannot be selected.
			</p>
		</div>
	{/snippet}
</Story>
<Story name="Custom cell size">
	{#snippet template()}
		<RangeExample prices />
	{/snippet}
</Story>
<Story name="Bound value">
	{#snippet template()}
		<div class="space-y-3">
			<Calendar.Root
				type="single"
				bind:value={selected}
				placeholder={november}
				class="border"
			/>
			<p class="text-muted-foreground text-sm">{selected?.toString() ?? 'Select a date'}</p>
		</div>
	{/snippet}
</Story>
<Story
	name="Multiple selection"
	args={{ type: 'multiple', value: [november, november.add({ days: 2 })] }}
/>
<Story name="Month and year selectors" args={{ captionLayout: 'dropdown' }} />
<Story name="Month selector" args={{ captionLayout: 'dropdown-months' }} />
<Story name="Year selector" args={{ captionLayout: 'dropdown-years' }} />
<Story name="Two months with selectors" args={{ captionLayout: 'dropdown', numberOfMonths: 2 }} />
<Story
	name="Paged navigation"
	args={{ numberOfMonths: 2, pagedNavigation: true, buttonVariant: 'outline' }}
/>
<Story name="Fixed weeks" args={{ fixedWeeks: true }} />
<Story
	name="Date bounds"
	args={{ minValue: new CalendarDate(2026, 11, 10), maxValue: new CalendarDate(2026, 11, 25) }}
/>
<Story name="Disabled dates" args={{ isDateDisabled: (date: DateValue) => date.day % 3 === 0 }} />
<Story
	name="Unavailable dates"
	args={{ isDateUnavailable: (date: DateValue) => date.day % 3 === 0 }}
/>
<Story name="Disabled" args={{ disabled: true, captionLayout: 'dropdown' }} />
<Story name="Readonly" args={{ readonly: true }} />
<Story name="French weekdays" args={{ locale: 'fr-FR', weekStartsOn: 1 }} />
<Story name="Right to left" args={{ locale: 'ar-EG', dir: 'rtl', captionLayout: 'dropdown' }} />
<Story name="Larger cells" args={{ class: 'border [--cell-size:3rem]' }} />
<Story
	name="Custom options"
	args={{
		captionLayout: 'dropdown',
		months: [1, 4, 7, 11],
		years: [2024, 2025, 2026, 2027],
		monthFormat: 'short',
		yearFormat: '2-digit'
	}}
/>
<Story name="Custom day content">
	{#snippet template()}
		<Calendar.Root type="single" placeholder={november} class="border [--cell-size:3rem]">
			{#snippet day({ day, outsideMonth })}
				<Calendar.Day>
					<span>{day.day}</span>
					{#if !outsideMonth}
						<span class="text-muted-foreground text-xs">Event</span>
					{/if}
				</Calendar.Day>
			{/snippet}
		</Calendar.Root>
	{/snippet}
</Story>
<Story name="Custom composition">
	{#snippet template()}
		<Calendar.Root type="single" placeholder={november} class="border">
			{#snippet children({ months, weekdays })}
				<Calendar.Header class="justify-between">
					<Calendar.PrevButton />
					<Calendar.Heading />
					<Calendar.NextButton />
				</Calendar.Header>
				<Calendar.Months>
					{#each months as month (month.value.toString())}
						<Calendar.Month>
							<Calendar.Grid>
								<Calendar.GridHead>
									<Calendar.GridRow>
										{#each weekdays as weekday, index (index)}
											<Calendar.HeadCell>{weekday}</Calendar.HeadCell>
										{/each}
									</Calendar.GridRow>
								</Calendar.GridHead>
								<Calendar.GridBody>
									{#each month.weeks as week (week[0].toString())}
										<Calendar.GridRow>
											{#each week as date (date.toString())}
												<Calendar.Cell {date} month={month.value}>
													<Calendar.Day />
												</Calendar.Cell>
											{/each}
										</Calendar.GridRow>
									{/each}
								</Calendar.GridBody>
							</Calendar.Grid>
						</Calendar.Month>
					{/each}
				</Calendar.Months>
			{/snippet}
		</Calendar.Root>
	{/snippet}
</Story>
