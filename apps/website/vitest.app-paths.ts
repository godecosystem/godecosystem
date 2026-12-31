// Vitest runs without SvelteKit, so its virtual modules need stand-ins.
export const asset = (file: string) => `/${file}`;
