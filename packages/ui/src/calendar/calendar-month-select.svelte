<script lang="ts">
	import {
		Calendar as CalendarPrimitive,
		Select as SelectPrimitive,
		type WithoutChildrenOrChild
	} from 'bits-ui';

	import { cn } from '..';
	import * as Select from '../select';

	type Props = WithoutChildrenOrChild<SelectPrimitive.TriggerProps> & {
		months?: CalendarPrimitive.MonthSelectProps['months'];
		monthFormat?: CalendarPrimitive.MonthSelectProps['monthFormat'];
		value?: number;
		onValueChange: (month: number) => void;
	};

	let {
		ref = $bindable(null),
		class: className,
		value,
		months,
		monthFormat,
		disabled = false,
		onValueChange,
		...restProps
	}: Props = $props();
</script>

<CalendarPrimitive.MonthSelect {months} {monthFormat} {disabled}>
	{#snippet child({ props, monthItems, selectedMonthItem })}
		<Select.Root
			type="single"
			value={String(value ?? selectedMonthItem?.value ?? '')}
			disabled={props.disabled === true}
			allowDeselect={false}
			onValueChange={(month) => onValueChange(Number(month))}
		>
			<Select.Trigger
				bind:ref
				aria-label="Select a month"
				class={cn(
					'h-(--cell-size) w-auto max-w-none gap-1 px-2 text-sm font-medium [&>svg]:size-3.5',
					className
				)}
				{...restProps}
			>
				{monthItems.find((item) => item.value === (value ?? selectedMonthItem?.value))
					?.label}
			</Select.Trigger>
			<Select.Content>
				{#each monthItems as item (item.value)}
					<Select.Item value={String(item.value)} label={item.label} />
				{/each}
			</Select.Content>
		</Select.Root>
	{/snippet}
</CalendarPrimitive.MonthSelect>
