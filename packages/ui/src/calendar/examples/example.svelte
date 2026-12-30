<script lang="ts">
	import { CalendarDate, type DateValue } from '@internationalized/date';
	import { Calendar } from '@repo/ui/calendar';

	let value = $state<DateValue>();
	let placeholder = $state<DateValue>(new CalendarDate(2026, 11, 1));
</script>

<Calendar type="single" bind:value bind:placeholder captionLayout="dropdown" />
