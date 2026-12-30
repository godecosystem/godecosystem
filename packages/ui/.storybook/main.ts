import { fileURLToPath } from 'node:url';

import type { StorybookConfig } from '@storybook/svelte-vite';
import { defaultClientConditions } from 'vite';

const config: StorybookConfig = {
	stories: ['../src/**/*.stories.svelte'],
	addons: ['@storybook/addon-docs', '@storybook/addon-themes'],
	framework: {
		name: '@storybook/svelte-vite',
		options: {
			docgen: false,
			builder: {
				viteConfigPath: fileURLToPath(new URL('../vite.config.js', import.meta.url))
			}
		}
	},
	viteFinal(config) {
		config.resolve ??= {};
		config.resolve.conditions = [
			...new Set([...(config.resolve.conditions ?? defaultClientConditions), 'svelte'])
		];
		return config;
	}
};

export default config;
