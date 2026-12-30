import { createMarkdownProcessor } from './processor/index.js';

export { createMarkdownProcessor, defaultRemarkPlugins } from './processor/index.js';
export { defaultMarkdownConfig, defaultRehypePlugins } from './config.js';
export { parseHast, defaultLimits } from './safety.js';
export * from './types.js';

const processor = createMarkdownProcessor();
export const readMetadata = processor.readMetadata;
export const validate = processor.validate;
export const normalize = processor.normalize;
export const extractText = processor.extractText;
export const toHast = processor.toHast;
export const process = processor.process;
