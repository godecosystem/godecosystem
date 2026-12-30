<script lang="ts">
	import {
		Calendar as CalendarPrimitive,
		Select as SelectPrimitive,
		type WithoutChildrenOrChild
	} from 'bits-ui';

	import { cn } from '..';
	import * as Select from '../select';

	type Props = WithoutChildrenOrChild<SelectPrimitive.TriggerProps> & {
		years?: CalendarPrimitive.YearSelectProps['years'];
		yearFormat?: CalendarPrimitive.YearSelectProps['yearFormat'];
		value?: number;
		onValueChange: (year: number) => void;
	};

	let {
		ref = $bindable(null),
		class: className,
		value,
		years,
		yearFormat,
		disabled = false,
		onValueChange,
		...restProps
	}: Props = $props();
</script>

<CalendarPrimitive.YearSelect {years} {yearFormat} {disabled}>
	{#snippet child({ props, yearItems, selectedYearItem })}
		<Select.Root
			type="single"
			value={String(value ?? selectedYearItem?.value ?? '')}
			disabled={props.disabled === true}
			allowDeselect={false}
			onValueChange={(year) => onValueChange(Number(year))}
		>
			<Select.Trigger
				bind:ref
				aria-label="Select a year"
				class={cn(
					'h-(--cell-size) w-auto max-w-none gap-1 px-2 text-sm font-medium [&>svg]:size-3.5',
					className
				)}
				{...restProps}
			>
				{yearItems.find((item) => item.value === (value ?? selectedYearItem?.value))?.label}
			</Select.Trigger>
			<Select.Content>
				{#each yearItems as item (item.value)}
					<Select.Item value={String(item.value)} label={item.label} />
				{/each}
			</Select.Content>
		</Select.Root>
	{/snippet}
</CalendarPrimitive.YearSelect>
