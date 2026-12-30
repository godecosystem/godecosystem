---
title: 'Tooltip'
description: 'Show helpful text on hover or focus.'
---

## Usage

```svelte
<script lang="ts">
	import { Button } from '@repo/ui/button';
	import * as Tooltip from '@repo/ui/tooltip';
</script>

<Tooltip.Provider>
	<Tooltip.Root>
		<Tooltip.Trigger>
			{#snippet child({ props })}
				<Button {...props}>Help</Button>
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Content>More information about this action.</Tooltip.Content>
	</Tooltip.Root>
</Tooltip.Provider>
```

## Props

### TooltipContent

| Property       | Type                                                                              | Description                     | Default |
| -------------- | --------------------------------------------------------------------------------- | ------------------------------- | ------- |
| `showArrow`    | `boolean`                                                                         | Shows the CSS-positioned arrow. | `true`  |
| `arrowClasses` | `ClassValue`                                                                      | Additional arrow styling.       | —       |
| `portalProps`  | `ComponentProps<typeof import('@repo/ui/tooltip').TooltipContent>['portalProps']` | Props for the portal.           | —       |
| `side`         | `'top' \| 'right' \| 'bottom' \| 'left'`                                          | Configure the tooltip position. | —       |
| `sideOffset`   | `number`                                                                          | Configure the tooltip position. | —       |

The provider can instead wrap the application once in its layout. `TooltipContent` renders through a portal automatically. The arrow follows the content's resolved side and alignment. The trigger should have an accessible name independent of the tooltip.

The package exports `TooltipProps`, `TooltipTriggerProps`, `TooltipContentProps`, `TooltipPortalProps`, and `TooltipProviderProps`, with `RootProps`, `TriggerProps`, `ContentProps`, `PortalProps`, and `ProviderProps` aliases matching the component aliases. These describe the wrapper components, including the additional `showArrow`, `arrowClasses`, and `portalProps` content options.
