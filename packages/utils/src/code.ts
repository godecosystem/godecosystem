import {
	type BundledLanguage,
	type BundledTheme,
	codeToTokens,
	getTokenStyleObject,
	stringifyTokenStyle
} from 'shiki';

export type HighlightedCodeToken = {
	content: string;
	style: string;
};

export async function getHighlightedLines(
	code: string,
	language: BundledLanguage | 'text' | 'plaintext',
	theme?: BundledTheme
): Promise<HighlightedCodeToken[][]> {
	const { tokens } = await codeToTokens(code, {
		lang: language,
		...(theme === undefined
			? {
					themes: {
						light: 'github-light-high-contrast',
						dark: 'github-dark-high-contrast'
					},
					defaultColor: 'light-dark()',
					colorsRendering: 'none'
				}
			: { theme })
	});

	return tokens.map((line) =>
		line.map((token) => ({
			content: token.content,
			style: stringifyTokenStyle(token.htmlStyle ?? getTokenStyleObject(token))
		}))
	);
}
