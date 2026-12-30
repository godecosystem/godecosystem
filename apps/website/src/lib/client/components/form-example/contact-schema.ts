import * as v from 'valibot';

export const contactSchema = v.object({
	name: v.pipe(v.string(), v.minLength(2, 'Enter at least 2 characters.')),
	message: v.pipe(v.string(), v.minLength(10, 'Enter at least 10 characters.'))
});

export type ContactValues = v.InferInput<typeof contactSchema>;
