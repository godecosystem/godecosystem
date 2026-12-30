import type { ComponentProps } from 'svelte';

import type TooltipContent from './tooltip-content.svelte';
import type TooltipPortal from './tooltip-portal.svelte';
import type TooltipProvider from './tooltip-provider.svelte';
import type TooltipTrigger from './tooltip-trigger.svelte';
import type Tooltip from './tooltip.svelte';

export type TooltipProps = ComponentProps<typeof Tooltip>;
export type TooltipTriggerProps = ComponentProps<typeof TooltipTrigger>;
export type TooltipContentProps = ComponentProps<typeof TooltipContent>;
export type TooltipPortalProps = ComponentProps<typeof TooltipPortal>;
export type TooltipProviderProps = ComponentProps<typeof TooltipProvider>;
export type RootProps = TooltipProps;
export type TriggerProps = TooltipTriggerProps;
export type ContentProps = TooltipContentProps;
export type PortalProps = TooltipPortalProps;
export type ProviderProps = TooltipProviderProps;

export { default as Tooltip, default as Root } from './tooltip.svelte';
export { default as TooltipTrigger, default as Trigger } from './tooltip-trigger.svelte';
export { default as TooltipContent, default as Content } from './tooltip-content.svelte';
export { default as TooltipPortal, default as Portal } from './tooltip-portal.svelte';
export { default as TooltipProvider, default as Provider } from './tooltip-provider.svelte';
