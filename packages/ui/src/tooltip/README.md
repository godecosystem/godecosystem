# Tooltip Component

A multi-part component system for displaying contextual information on hover or focus.

`TooltipContent` renders a CSS-positioned arrow by default. Pass `showArrow={false}` to hide it; its side and alignment follow the content's resolved `data-side` and `data-align` values.

## Files

- `tooltip.svelte`: Main tooltip container
- `tooltip-trigger.svelte`: Element that triggers the tooltip
- `tooltip-content.svelte`: Tooltip content display
- `tooltip-provider.svelte`: Context provider for tooltips
- `tooltip-portal.svelte`: Portal for rendering tooltips outside the DOM hierarchy
- `index.ts`: Barrel export for easy importing all tooltip components
- `test/tooltip.test.ts` and `test/tooltip.test-fixture.svelte`: Tooltip content and arrow tests

## Usage

```svelte
<script lang="ts">
	import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@repo/ui/tooltip';
</script>

<TooltipProvider>
	<Tooltip>
		<TooltipTrigger>Help</TooltipTrigger>
		<TooltipContent>More information about this action.</TooltipContent>
	</Tooltip>
</TooltipProvider>
```

The provider can instead wrap the application once in its layout. `TooltipContent` renders through a portal automatically; configure its position with props such as `side` and `sideOffset`. The trigger should have an accessible name independent of the tooltip.

The package exports `TooltipProps`, `TooltipTriggerProps`, `TooltipContentProps`, `TooltipPortalProps`, and `TooltipProviderProps`, with `RootProps`, `TriggerProps`, `ContentProps`, `PortalProps`, and `ProviderProps` aliases matching the component aliases. These describe the wrapper components, including the additional `showArrow`, `arrowClasses`, and `portalProps` content options.
