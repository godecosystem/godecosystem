import { expect, it } from 'vitest';

import { downloadFormats } from '..';

it('neutralizes spreadsheet formulas in CSV text without changing numeric values', async () => {
	const blob = await downloadFormats.csv.getBlob({
		headers: [{ id: 'value', label: '=header' }],
		rows: [
			{ value: '=1+1' },
			{ value: ' +1+1' },
			{ value: '\t=1+1' },
			{ value: '-1+1' },
			{ value: '@SUM(A1:A2)' },
			{ value: -1 }
		]
	});
	const lines = (await blob.text()).replace(/^\uFEFF/, '').split('\r\n');

	expect(lines).toEqual([
		"'=header",
		"'=1+1",
		"' +1+1",
		"'\t=1+1",
		"'-1+1",
		"'@SUM(A1:A2)",
		'-1'
	]);
});
