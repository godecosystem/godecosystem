---
title: 'Calendar'
description: 'Select one or more dates from a calendar.'
---

## Usage

```svelte
<script lang="ts">
	import { CalendarDate, type DateValue } from '@internationalized/date';
	import { Calendar } from '@repo/ui/calendar';

	let value = $state<DateValue>();
	let placeholder = $state<DateValue>(new CalendarDate(2026, 11, 1));
</script>

<Calendar type="single" bind:value bind:placeholder />
```

## Props

| Property        | Type                                                                 | Description                                            | Default  |
| --------------- | -------------------------------------------------------------------- | ------------------------------------------------------ | -------- |
| `type`          | `'single' \| 'multiple'`                                             | Date selection mode.                                   | Required |
| `value`         | `DateValue \| DateValue[]`                                           | Bindable date, or an array of dates in multiple mode.  | —        |
| `placeholder`   | `DateValue`                                                          | Bindable displayed date, independent of the selection. | —        |
| `captionLayout` | `CaptionLayout`                                                      | Calendar caption layout.                               | `label`  |
| `months`        | `number[]`                                                           | Options for the corresponding selectors.               | —        |
| `years`         | `number[]`                                                           | Options for the corresponding selectors.               | —        |
| `monthFormat`   | `Intl.DateTimeFormatOptions['month'] \| ((month: number) => string)` | Customize selector labels.                             | —        |
| `yearFormat`    | `Intl.DateTimeFormatOptions['year'] \| ((year: number) => string)`   | Customize selector labels.                             | —        |
| `buttonVariant` | `ButtonVariant`                                                      | Shared button style for navigation buttons.            | `ghost`  |
| `day`           | `Snippet<[{ day: DateValue; outsideMonth: boolean }]>`               | Snippet to customize each day.                         | —        |

Use `DateValue` objects rather than native `Date` or date strings. The placeholder updates during navigation. There is no SvelteKit or server dependency.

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
