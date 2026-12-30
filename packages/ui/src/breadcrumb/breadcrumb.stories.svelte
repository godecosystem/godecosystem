<script module lang="ts">
	import SlashIcon from '@lucide/svelte/icons/slash';
	import { defineMeta } from '@storybook/svelte-vite';

	import Button from '../button';
	import * as DropdownMenu from '../dropdown-menu';
	import * as Breadcrumb from './';
	import { Root as BreadcrumbRoot } from './';

	const { Story } = defineMeta({
		title: 'UI/Breadcrumb',
		component: BreadcrumbRoot,
		tags: ['autodocs']
	});
</script>

<Story name="Default" asChild>
	<Breadcrumb.Root>
		<Breadcrumb.List>
			<Breadcrumb.Item>
				<Breadcrumb.Link href="#home">Home</Breadcrumb.Link>
			</Breadcrumb.Item>
			<Breadcrumb.Separator />
			<Breadcrumb.Item>
				<Breadcrumb.Link href="#components">Components</Breadcrumb.Link>
			</Breadcrumb.Item>
			<Breadcrumb.Separator />
			<Breadcrumb.Item>
				<Breadcrumb.Page>Breadcrumb</Breadcrumb.Page>
			</Breadcrumb.Item>
		</Breadcrumb.List>
	</Breadcrumb.Root>
</Story>

<Story name="Ellipsis dropdown" asChild>
	<Breadcrumb.Root>
		<Breadcrumb.List>
			<Breadcrumb.Item>
				<Breadcrumb.Link href="#home">Home</Breadcrumb.Link>
			</Breadcrumb.Item>
			<Breadcrumb.Separator />
			<Breadcrumb.Item>
				<DropdownMenu.Root>
					<DropdownMenu.Trigger>
						{#snippet child({ props })}
							<Button
								{...props}
								variant="ghost"
								size="icon-sm"
								aria-label="Show collapsed breadcrumbs"
								class="data-[state=open]:bg-muted data-[state=open]:text-foreground data-[state=open]:shadow"
							>
								<Breadcrumb.Ellipsis />
							</Button>
						{/snippet}
					</DropdownMenu.Trigger>
					<DropdownMenu.Content align="start">
						<DropdownMenu.Link href="#documentation">Documentation</DropdownMenu.Link>
						<DropdownMenu.Link href="#components">Components</DropdownMenu.Link>
						<DropdownMenu.Link href="#navigation">Navigation</DropdownMenu.Link>
					</DropdownMenu.Content>
				</DropdownMenu.Root>
			</Breadcrumb.Item>
			<Breadcrumb.Separator />
			<Breadcrumb.Item>
				<Breadcrumb.Page>Breadcrumb</Breadcrumb.Page>
			</Breadcrumb.Item>
		</Breadcrumb.List>
	</Breadcrumb.Root>
</Story>

<Story name="Custom separator" asChild>
	<Breadcrumb.Root>
		<Breadcrumb.List>
			<Breadcrumb.Item>
				<Breadcrumb.Link href="#home">Home</Breadcrumb.Link>
			</Breadcrumb.Item>
			<Breadcrumb.Separator><SlashIcon /></Breadcrumb.Separator>
			<Breadcrumb.Item>
				<Breadcrumb.Link href="#components">Components</Breadcrumb.Link>
			</Breadcrumb.Item>
			<Breadcrumb.Separator><SlashIcon /></Breadcrumb.Separator>
			<Breadcrumb.Item>
				<Breadcrumb.Page>Breadcrumb</Breadcrumb.Page>
			</Breadcrumb.Item>
		</Breadcrumb.List>
	</Breadcrumb.Root>
</Story>

<Story name="Wrapping" asChild>
	<div class="max-w-xs">
		<Breadcrumb.Root>
			<Breadcrumb.List>
				<Breadcrumb.Item>
					<Breadcrumb.Link href="#home">Home</Breadcrumb.Link>
				</Breadcrumb.Item>
				<Breadcrumb.Separator />
				<Breadcrumb.Item>
					<Breadcrumb.Link href="#documentation">Documentation</Breadcrumb.Link>
				</Breadcrumb.Item>
				<Breadcrumb.Separator />
				<Breadcrumb.Item>
					<Breadcrumb.Link href="#components">Components</Breadcrumb.Link>
				</Breadcrumb.Item>
				<Breadcrumb.Separator />
				<Breadcrumb.Item>
					<Breadcrumb.Page>Breadcrumb navigation</Breadcrumb.Page>
				</Breadcrumb.Item>
			</Breadcrumb.List>
		</Breadcrumb.Root>
	</div>
</Story>
