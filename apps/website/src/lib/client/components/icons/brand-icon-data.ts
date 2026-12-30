/*
 * Markdown, ChatGPT and Claude icons from Tabler Icons, https://tabler.io/icons
 *
 * MIT License
 * Copyright (c) 2020-2026 Paweł Kuna
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
import type { LucideIconData } from '@lucide/svelte';

export const githubIcon: LucideIconData = {
	name: 'github',
	size: 20,
	node: [
		[
			'path',
			{
				d: 'M10 0C4.475 0 0 4.475 0 10a9.994 9.994 0 006.838 9.488c.5.087.687-.213.687-.476 0-.237-.013-1.024-.013-1.862-2.512.463-3.162-.612-3.362-1.175-.113-.287-.6-1.175-1.025-1.412-.35-.188-.85-.65-.013-.663.788-.013 1.35.725 1.538 1.025.9 1.512 2.337 1.087 2.912.825.088-.65.35-1.088.638-1.338-2.225-.25-4.55-1.112-4.55-4.937 0-1.088.387-1.987 1.025-2.688-.1-.25-.45-1.274.1-2.65 0 0 .837-.262 2.75 1.026a9.28 9.28 0 012.5-.338c.85 0 1.7.112 2.5.337 1.912-1.3 2.75-1.024 2.75-1.024.55 1.375.2 2.4.1 2.65.637.7 1.025 1.587 1.025 2.687 0 3.838-2.337 4.688-4.562 4.938.362.312.675.912.675 1.85 0 1.337-.013 2.412-.013 2.75 0 .262.188.574.688.474A10.016 10.016 0 0020 10c0-5.525-4.475-10-10-10z'
			}
		]
	]
};

export const markdownIcon: LucideIconData = {
	name: 'markdown',
	size: 24,
	node: [
		[
			'path',
			{ d: 'M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10' }
		],
		['path', { d: 'M7 15v-6l2 2l2 -2v6' }],
		['path', { d: 'M14 13l2 2l2 -2m-2 2v-6' }]
	]
};

export const chatgptIcon: LucideIconData = {
	name: 'chatgpt',
	size: 24,
	node: [
		['path', { d: 'M11.217 19.384a3.501 3.501 0 0 0 6.783 -1.217v-5.167l-6 -3.35' }],
		['path', { d: 'M5.214 15.014a3.501 3.501 0 0 0 4.446 5.266l4.34 -2.534v-6.946' }],
		[
			'path',
			{
				d: 'M6 7.63c-1.391 -.236 -2.787 .395 -3.534 1.689a3.474 3.474 0 0 0 1.271 4.745l4.263 2.514l6 -3.348'
			}
		],
		['path', { d: 'M12.783 4.616a3.501 3.501 0 0 0 -6.783 1.217v5.067l6 3.45' }],
		['path', { d: 'M18.786 8.986a3.501 3.501 0 0 0 -4.446 -5.266l-4.34 2.534v6.946' }],
		[
			'path',
			{
				d: 'M18 16.302c1.391 .236 2.787 -.395 3.534 -1.689a3.474 3.474 0 0 0 -1.271 -4.745l-4.308 -2.514l-5.955 3.42'
			}
		]
	]
};

export const claudeIcon: LucideIconData = {
	name: 'claude',
	size: 24,
	node: [
		['path', { d: 'M12 12h-8.84' }],
		['path', { d: 'M12 12l-7.48 -4.86' }],
		['path', { d: 'M12 12l-3.95 -8.09' }],
		['path', { d: 'M12 12l1.48 -8.41' }],
		['path', { d: 'M12 12l5.85 -6.72' }],
		['path', { d: 'M12 12l8.69 -1.22' }],
		['path', { d: 'M12 12l8.68 2.33' }],
		['path', { d: 'M12 12l6.89 5.79' }],
		['path', { d: 'M12 12l4.12 7.76' }],
		['path', { d: 'M12 12l-.47 8.93' }],
		['path', { d: 'M12 12l-4.96 7.36' }],
		['path', { d: 'M12 12l-7 4.72' }]
	]
};
