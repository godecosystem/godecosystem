<script module lang="ts">
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
	import CircleXIcon from '@lucide/svelte/icons/circle-x';
	import InfoIcon from '@lucide/svelte/icons/info';
	import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert';
	import { defineMeta } from '@storybook/svelte-vite';

	import { type AlertVariant, alertVariants, Description, Header, Root, Title } from './';

	const variantOptions = Object.keys(
		alertVariants.variants.variant
	) as NonNullable<AlertVariant>[];

	const { Story } = defineMeta({
		title: 'UI/Alert',
		component: Root,
		tags: ['autodocs'],
		argTypes: {
			variant: { control: 'select', options: variantOptions }
		}
	});
</script>

<Story name="Default" args={{ variant: 'default' }}>
	<Header>
		<InfoIcon aria-hidden="true" />
		<Title>Heads up</Title>
	</Header>
	<Description>There is an update available.</Description>
</Story>

<Story name="Info" args={{ variant: 'info' }}>
	<Header>
		<InfoIcon aria-hidden="true" />
		<Title>Information</Title>
	</Header>
	<Description>Your changes will be saved automatically.</Description>
</Story>

<Story name="Success" args={{ variant: 'success' }}>
	<Header>
		<CircleCheckIcon aria-hidden="true" />
		<Title>Changes saved</Title>
	</Header>
	<Description>Your changes have been saved successfully.</Description>
</Story>

<Story name="Warning" args={{ variant: 'warning' }}>
	<Header>
		<TriangleAlertIcon aria-hidden="true" />
		<Title>Review your changes</Title>
	</Header>
	<Description>Some fields still need your attention.</Description>
</Story>

<Story name="Destructive" args={{ variant: 'destructive' }}>
	<Header>
		<CircleXIcon aria-hidden="true" />
		<Title>Unable to save</Title>
	</Header>
	<Description>Try again after checking your connection.</Description>
</Story>

<Story name="Title only">
	<Header><Title>No updates available</Title></Header>
</Story>
