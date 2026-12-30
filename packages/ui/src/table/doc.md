---
title: 'Table'
description: 'Composable semantic table elements and an optional scrolling wrapper.'
---

## Usage

```svelte
<script lang="ts">
	import * as Table from '@repo/ui/table';
</script>

<Table.Wrapper>
	<Table.Root>
		<Table.Caption>Skills</Table.Caption>
		<Table.Header><Table.Row><Table.Head scope="col">Name</Table.Head></Table.Row></Table.Header
		>
		<Table.Body><Table.Row><Table.Cell>TypeScript</Table.Cell></Table.Row></Table.Body>
	</Table.Root>
</Table.Wrapper>
```

## Props

### Wrapper

| Property      | Type                                                             | Description                                          | Default |
| ------------- | ---------------------------------------------------------------- | ---------------------------------------------------- | ------- |
| `class`       | `ClassValue`                                                     | Classes for the outer container.                     | —       |
| `scrollClass` | `ClassValue`                                                     | Classes for the inner scrolling container.           | —       |
| `ref`         | `ComponentProps<typeof import('@repo/ui/table').Wrapper>['ref']` | Bindable reference to the inner scrolling container. | —       |

Parts forward their native attributes and support bindable `ref`. Use headings and captions appropriate to the data.
