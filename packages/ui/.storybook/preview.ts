import { withThemeByClassName } from '@storybook/addon-themes';
import type { Preview } from '@storybook/svelte';

import PreviewWrapper from './preview-wrapper.svelte';
import './preview.css';

const preview: Preview = {
	initialGlobals: { theme: 'light' },
	parameters: {
		docs: { canvas: { withToolbar: true } },
		layout: 'padded',
		controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } }
	},
	decorators: [
		withThemeByClassName({ themes: { light: '', dark: 'dark' }, defaultTheme: 'light' }),
		(_Story, context) => ({
			Component: PreviewWrapper,
			props: {
				mode: context.globals.theme ?? 'light'
			}
		})
	]
};

export default preview;
