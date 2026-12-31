import { describe, expect, it } from 'vitest';

import { renderDocMarkdown } from '../../markdown.config.js';
import { prepareExamples } from './example.js';
import { prepareAgentMarkdown } from './index.js';

const example =
	'<!-- godeco:example -->\n[Basic tooltip](../../godot/addons/godeco_ui/examples/basic/)';

describe('example markers', () => {
	it('renders a marked addon link as a live example', async () => {
		const document = JSON.stringify(await renderDocMarkdown(example));

		expect(document).toContain('res://addons/godeco_ui/examples/basic\\"');
		expect(document).toContain('Basic tooltip');
	});

	it('stays a normal link outside the website', () => {
		expect(prepareAgentMarkdown(example).trim()).toBe(
			'[Basic tooltip](../../godot/addons/godeco_ui/examples/basic/)'
		);
	});

	it('leaves markers inside code blocks alone', () => {
		const source = `\`\`\`md\n${example}\n\`\`\``;

		expect(prepareExamples(source)).toBe(source);
	});

	it('rejects a marker without a link into an addon', () => {
		expect(() => prepareExamples('<!-- godeco:example -->\n[Docs](./tooltip.md)')).toThrow(
			'line 1'
		);
	});
});
