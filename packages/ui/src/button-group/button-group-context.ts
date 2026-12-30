import { createContext } from 'svelte';

import type { ButtonSize, ButtonVariant } from '../button';

export type ButtonGroupContext = {
	readonly variant: ButtonVariant;
	readonly size: ButtonSize;
};

export const [getButtonGroupContext, setButtonGroupContext] = createContext<ButtonGroupContext>();
