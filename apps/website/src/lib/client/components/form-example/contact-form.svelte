<script lang="ts">
	import { Button } from '@repo/ui/button';
	import * as Form from '@repo/ui/form';
	import { Input } from '@repo/ui/input';
	import { Textarea } from '@repo/ui/textarea';

	import { contactSchema, type ContactValues } from './contact-schema';

	type Props = {
		defaultValues: ContactValues;
	};

	let { defaultValues }: Props = $props();

	const form = Form.createForm(() => ({
		// Declare defaults on the client or pass them from +page.server.ts.
		defaultValues,
		validators: { onDynamic: contactSchema },
		// eslint-disable-next-line @typescript-eslint/no-unused-vars -- Expose the submitted value in the example.
		onSubmit: ({ value }) => {
			// Handle submit here.
		}
	}));
</script>

<div class="grid gap-6 lg:grid-cols-2 lg:gap-8">
	<section aria-label="Your profile" class="min-w-0">
		<h3 class="text-lg font-semibold">Your profile</h3>
		<p class="text-muted-foreground mt-1 mb-6 text-sm leading-6">
			Edit the server-provided name and write a short message.
		</p>
		<Form.Root {form} class="grid gap-6">
			<Form.Field name="name" class="grid gap-2">
				<Form.Label>Your name</Form.Label>
				<Form.Control>
					{#snippet children({ props, binding })}
						<Input
							{...props}
							bind:value={binding.value}
							placeholder="Alex Morgan"
							autocomplete="name"
						/>
					{/snippet}
				</Form.Control>
				<Form.Description>What should we call you?</Form.Description>
				<Form.FieldErrors />
			</Form.Field>

			<Form.Field name="message" class="grid gap-2">
				<Form.Label>Your message</Form.Label>
				<Form.Control>
					{#snippet children({ props, binding })}
						<Textarea
							{...props}
							bind:value={binding.value}
							placeholder="Tell us what you're working on..."
							variant="large"
						/>
					{/snippet}
				</Form.Control>
				<Form.Description>Write at least 10 characters.</Form.Description>
				<Form.FieldErrors />
			</Form.Field>

			<div class="flex flex-wrap items-center gap-3">
				<Form.SubmitButton>Try submitting</Form.SubmitButton>
				<Button variant="ghost" onclick={() => form.reset()}>Reset</Button>
			</div>
		</Form.Root>
		<p class="text-muted-foreground mt-5 text-xs leading-5">
			This preview stays in your browser. Nothing is sent or saved.
		</p>
	</section>

	{#snippet state()}
		<p class="text-muted-foreground mt-2 mb-4 text-sm leading-6">
			Values and validation state update as you interact. Debug output can contain sensitive
			data; do not expose it in production.
		</p>
		<div class="[&>pre]:bg-muted/40 [&>pre]:max-h-96">
			<Form.Debug {form} />
		</div>
	{/snippet}

	<section
		aria-label="Live form state"
		class="border-border hidden min-w-0 border-l pl-8 lg:block"
	>
		<h3 class="text-lg font-semibold">Live form state</h3>
		{@render state()}
	</section>
	<details class="border-border min-w-0 border-t pt-5 lg:hidden">
		<summary class="cursor-pointer text-sm font-semibold">View live form state</summary>
		{@render state()}
	</details>
</div>
