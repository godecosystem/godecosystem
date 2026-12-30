import { prepareFileTrees } from './file-tree.js';
import { prepareSteps } from './steps.js';

export function prepareDocMarkdown(source: string): string {
	return prepareSteps(prepareFileTrees(source));
}
