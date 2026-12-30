# Calendar

A composable date-selection calendar built on Bits UI and `@internationalized/date`, with a default layout similar to [shadcn-svelte Calendar](https://www.shadcn-svelte.com/docs/components/calendar). It supports single or multiple dates, localized captions, and month/year selectors. The public calendar does not support range selection.

## Files

- `calendar.svelte` - complete calendar with bindable value, placeholder, and ref; optional custom content and day snippets.
- `calendar-caption.svelte` - localized caption with label or selector layouts.
- `calendar-header.svelte` and `calendar-heading.svelte` - header and accessible calendar heading integration.
- `calendar-month.svelte` and `calendar-months.svelte` - month containers.
- `calendar-nav.svelte`, `calendar-prev-button.svelte`, and `calendar-next-button.svelte` - navigation layout and buttons.
- `calendar-month-select.svelte` and `calendar-year-select.svelte` - shared Select components using Bits UI calendar options and disabled state.
- `calendar-grid.svelte`, `calendar-grid-head.svelte`, `calendar-grid-body.svelte`, and `calendar-grid-row.svelte` - semantic date grid.
- `calendar-head-cell.svelte`, `calendar-cell.svelte`, and `calendar-day.svelte` - weekday headings, date cells, and selectable days.
- `index.ts` - public component exports, with short and `Calendar`-prefixed aliases.
- `calendar.stories.svelte` - selection modes, presets, date and time inputs, booked dates, captions, navigation, constraints, localization, and custom composition examples.
- `calendar-range-example.svelte` - story-only range and custom-cell examples composed directly from Bits UI's range calendar; it is not a public export.
- `test/` - calendar interaction and accessibility tests.

## Usage

```svelte
<script lang="ts">
	import { CalendarDate, type DateValue } from '@internationalized/date';
	import { Calendar } from '@repo/ui/calendar';

	let value = $state<DateValue>();
	let placeholder = $state<DateValue>(new CalendarDate(2026, 11, 1));
</script>

<Calendar type="single" bind:value bind:placeholder captionLayout="dropdown" class="border" />
```

Use `DateValue` objects rather than native `Date` or date strings. `value` is one date or `undefined` in single mode and an array in multiple mode. `placeholder` controls the displayed date, independently of selection, and updates during navigation. There is no SvelteKit or server dependency.

`captionLayout` accepts `label` (default), `dropdown`, `dropdown-months`, and `dropdown-years`. Pass `months` and `years` to customize selector options, and `monthFormat` and `yearFormat` to customize labels. Selectors in each displayed month navigate relative to that month's position, including across year boundaries.

Month and year selectors use the shared Select component, including its keyboard navigation and popup list. When composing `MonthSelect` or `YearSelect` directly, pass a numeric `value` and an `onValueChange` callback receiving the selected number; refs point to the Select trigger button. `Caption` connects these callbacks to the calendar placeholder.

`Nav` ignores pointer events between its navigation buttons so its absolute layout does not block caption selectors. Direct child buttons remain clickable.

The root forwards Bits UI options such as `locale`, `weekStartsOn`, `fixedWeeks`, `numberOfMonths`, `pagedNavigation`, `minValue`, `maxValue`, `isDateDisabled`, `isDateUnavailable`, `disabled`, `readonly`, `preventDeselect`, `initialFocus`, and `maxDays`. Disabled dates cannot be selected. Unavailable dates retain Bits UI's unavailable styling and selection restrictions. In multiple mode, exceeding `maxDays` preserves Bits UI's behavior: selection resets to the newly clicked date.

Use `isDateDisabled` to prevent booking dates and `isDateUnavailable` to mark dates as unavailable. Both prevent selection in the installed Bits UI version; unavailable dates remain focusable and are styled differently. The booked-dates story uses disabled dates.

Use `buttonVariant` to style both navigation buttons. Set `--cell-size` via a class such as `[--cell-size:3rem]` to resize the calendar, including with responsive Tailwind classes. Components accept consumer classes, and element-owning parts expose bindable refs.

The presets story sets both `value` and `placeholder` so the chosen date is visible. The date and time story composes the calendar with separate time inputs; the calendar itself does not combine them into a date-time value. For ranges, use [Bits UI Range Calendar](https://bits-ui.com/docs/components/range-calendar); the range and custom-cell-size stories demonstrate a separate composition, not a `Calendar` selection mode.

## Custom composition

`Root` and `Calendar` are aliases for the complete calendar. Providing a `children` snippet replaces the default layout; it receives `months` and `weekdays`. Use `Header`, `Heading`, `Nav`, `PrevButton`, `NextButton`, `Months`, `Month`, `Grid`, `GridHead`, `GridBody`, `GridRow`, `HeadCell`, `Cell`, and `Day` to compose it. `Cell` needs both its `date` and the displayed `month`; `Day` must be inside a `Cell`.

The optional `day` snippet receives `{ day, outsideMonth }` and replaces each default day. Render `Day` inside it to retain date selection and keyboard support. See the stories for complete custom layout and day examples.

`Caption` needs the displayed `month`, and dropdown captions need `bind:placeholder` to the root's placeholder. Pass `monthIndex` when rendering several months, and keep `locale`, formatting, and selector options aligned with the root. Keep interactive selectors outside `Heading`, which Bits UI hides from screen readers in favor of its own announced calendar heading; `Caption` handles this automatically.
