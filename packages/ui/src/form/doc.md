---
title: 'Form'
description: 'Build forms with TanStack Svelte Form.'
---

## Usage

Use a validation schema and an application-owned submission handler. SvelteKit and any particular validation library are optional.

Put a schema in `onDynamic` to use the default validation policy:

```svelte
<script lang="ts">
	import * as Form from '@repo/ui/form';
	import { Input } from '@repo/ui/input';
	import * as v from 'valibot';

	const schema = v.object({
		name: v.pipe(v.string(), v.minLength(2, 'Enter at least 2 characters.'))
	});

	const form = Form.createForm(() => ({
		defaultValues: { name: '' },
		validators: { onDynamic: schema },
		onSubmit: async ({ value }) => {
			// Save value in the application.
		}
	}));
</script>

<Form.Root {form}>
	<Form.Field name="name">
		<Form.Label>Name</Form.Label>
		<Form.Control>
			{#snippet children({ props, binding })}
				<Input {...props} bind:value={binding.value} />
			{/snippet}
		</Form.Control>
		<Form.Description>Enter your preferred name.</Form.Description>
		<Form.FieldErrors />
	</Form.Field>
	<Form.SubmitButton>Save</Form.SubmitButton>
</Form.Root>
```

## Props

### Root

| Property | Type                                                          | Description                    | Default |
| -------- | ------------------------------------------------------------- | ------------------------------ | ------- |
| `form`   | `ComponentProps<typeof import('@repo/ui/form').Root>['form']` | Form returned by `createForm`. | —       |

### Field

| Property | Type     | Description                                                     | Default |
| -------- | -------- | --------------------------------------------------------------- | ------- |
| `name`   | `string` | Name of the string field.                                       | —       |
| `id`     | `string` | Optional ID shared by the field's label, control, and messages. | —       |

### Control

| Property   | Type                                              | Description                                                | Default |
| ---------- | ------------------------------------------------- | ---------------------------------------------------------- | ------- |
| `children` | `ComponentProps<typeof Form.Control>['children']` | Snippet receiving control `props` and the value `binding`. | —       |

### FieldErrors

| Property  | Type      | Description                         | Default |
| --------- | --------- | ----------------------------------- | ------- |
| `showOne` | `boolean` | Show only the first distinct error. | —       |

### SubmitButton

| Property          | Type     | Description                                    | Default |
| ----------------- | -------- | ---------------------------------------------- | ------- |
| `successDuration` | `number` | Duration of the success state in milliseconds. | —       |

## Validation

For each field, an empty blur does not run the dynamic validator. The first non-empty blur runs it; later changes revalidate immediately. Submitting validates every field and enables validation on change. Resetting the form restores the initial behavior. Form-level schemas can calculate errors for other fields, but errors are shown only after the field is activated or the form is submitted.

The default policy tracks interactions through `Form.Control`. Programmatic changes and direct TanStack fields do not activate it. Pass `validationLogic` to `createForm` to replace the policy; TanStack's other validator options retain their usual behavior.

`Form.Control` supplies `id`, `name`, `onfocus`, `onblur`, `aria-invalid`, `aria-describedby`, and `data-slot` in `props`. Spread them onto the control and bind `binding.value` to a string input or textarea, not a separate variable. Numeric, checkbox, file, and select controls require different value semantics.

`Form.Field` generates an ID or accepts an explicit `id`. Its label, description, and errors are linked automatically. Duplicate messages are shown once; messages may be strings or objects with a string `message`.

`Form.FieldErrors` shows distinct errors in a list. Set `showOne` to show only the first.

`Form.SubmitButton` accepts shared button props and a `successDuration` in milliseconds. It is disabled while submitting and briefly after a successful submission.

## Field checklists

`Form.FieldChecklist` displays every supplied requirement with a check or an X. Each item's `check` function receives the current string value and returns whether that requirement is met. Checks run as the value changes, independently of form validation. Keep them synchronous and free of side effects.

Share checks with your schema to avoid maintaining the same rule twice:

```svelte
<script lang="ts">
	import * as Form from '@repo/ui/form';
	import * as v from 'valibot';

	const minimum = {
		label: 'Your password must be at least 8 characters long.',
		check: (value: string) => value.length >= 8
	};
	const requirements = [minimum];
	const schema = v.object({
		password: v.pipe(v.string(), v.check(minimum.check, minimum.label))
	});
</script>

<!-- Inside the password Form.Field -->
<Form.FieldChecklist items={requirements} visibility="onFocus" />
```

`visibility` defaults to `always`. Use `onFocus` to show the checklist while its control is focused, or `onError` to show it while the field has a visible validation error. Visible checklists are linked to the control as descriptions, and their status is available to screen readers without relying on color.

The password story demonstrates all seven requirements and shares their checks with the Valibot schema. Standard Schema does not expose a list of rules, so the checklist cannot discover them automatically.

The checklist, its items, and their icons expose `form-field-checklist`, `form-field-checklist-item`, and `form-field-checklist-icon` data slots. Errors expose `form-field-errors` and `form-field-error`.

## Customizing items

Both components accept an `item` snippet inside their list items. Error snippets receive the error text. Checklist snippets receive the requirement and an `isError` boolean; include the requirement label in the snippet so it remains accessible.

```svelte
<Form.FieldErrors showOne>
	{#snippet item(error)}
		<strong>{error}</strong>
	{/snippet}
</Form.FieldErrors>

<Form.FieldChecklist items={requirements}>
	{#snippet item(requirement, isError)}
		<span aria-hidden="true">{isError ? '!' : '+'}</span>
		<span>{requirement.label}</span>
	{/snippet}
</Form.FieldChecklist>
```

Checklist items retain their screen-reader status text and `data-state` when customized; default icons are not rendered.

## Debugging and state

`<Form.Debug {form} />` displays JSON-compatible values, form and field errors, per-field dirty, touched, blurred, and validating flags, and form validation and submission state. It updates as the form changes. Render it only when appropriate: values and errors may contain sensitive data.

The same information is available from the TanStack form's `state` and `useSelector`. TanStack's `isDirty` means the field has been modified, not necessarily that its current value differs from its default; use `isDefaultValue` to check the latter.

Validate again at the server boundary and handle submission failures in the application. Client validation is not a substitute for backend validation.
