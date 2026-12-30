<script lang="ts">
	import { CalendarDate, isEqualMonth, isWeekend } from '@internationalized/date';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { type DateRange, RangeCalendar } from 'bits-ui';

	type Props = {
		prices?: boolean;
	};

	let { prices = false }: Props = $props();
	const start = new CalendarDate(2026, 11, 12);
	let value = $state<DateRange>({ start, end: start.add({ days: 5 }) });
</script>

<RangeCalendar.Root
	bind:value
	numberOfMonths={prices ? 1 : 2}
	weekdayFormat="short"
	class="bg-background w-fit rounded-lg border p-3 [--cell-size:2.5rem] md:[--cell-size:3rem]"
>
	{#snippet children({ months, weekdays })}
		<RangeCalendar.Header class="mb-3 flex items-center justify-between gap-4">
			<RangeCalendar.PrevButton class="hover:bg-accent rounded-md p-2">
				<ChevronLeft class="size-4" />
			</RangeCalendar.PrevButton>
			<RangeCalendar.Heading class="text-sm font-medium" />
			<RangeCalendar.NextButton class="hover:bg-accent rounded-md p-2">
				<ChevronRight class="size-4" />
			</RangeCalendar.NextButton>
		</RangeCalendar.Header>
		<div class="flex flex-col gap-4 md:flex-row">
			{#each months as month (month.value.toString())}
				<RangeCalendar.Grid class="border-collapse">
					<RangeCalendar.GridHead>
						<RangeCalendar.GridRow class="flex">
							{#each weekdays as weekday, index (index)}
								<RangeCalendar.HeadCell
									class="text-muted-foreground w-(--cell-size) text-xs"
								>
									{weekday}
								</RangeCalendar.HeadCell>
							{/each}
						</RangeCalendar.GridRow>
					</RangeCalendar.GridHead>
					<RangeCalendar.GridBody>
						{#each month.weeks as week (week[0].toString())}
							<RangeCalendar.GridRow class="flex">
								{#each week as date (date.toString())}
									<RangeCalendar.Cell {date} month={month.value}>
										<RangeCalendar.Day
											class="hover:bg-accent data-[outside-month]:text-muted-foreground data-[selected]:bg-accent data-[selection-start]:bg-primary data-[selection-start]:text-primary-foreground data-[selection-end]:bg-primary data-[selection-end]:text-primary-foreground flex size-(--cell-size) flex-col items-center justify-center rounded-md text-sm data-[disabled]:opacity-50"
										>
											{date.day}
											{#if prices && isEqualMonth(date, month.value)}
												<span class="text-xs"
													>{isWeekend(date, 'en-US')
														? '$120'
														: '$100'}</span
												>
											{/if}
										</RangeCalendar.Day>
									</RangeCalendar.Cell>
								{/each}
							</RangeCalendar.GridRow>
						{/each}
					</RangeCalendar.GridBody>
				</RangeCalendar.Grid>
			{/each}
		</div>
	{/snippet}
</RangeCalendar.Root>
<output aria-label="Selected range" class="text-muted-foreground mt-2 block text-sm">
	{value.start?.toString() ?? 'Select a start date'} – {value.end?.toString() ??
		'Select an end date'}
</output>
