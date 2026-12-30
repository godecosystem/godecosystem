<script lang="ts">
	import CopyIcon from '@lucide/svelte/icons/copy';
	import LogOutIcon from '@lucide/svelte/icons/log-out';
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import SettingsIcon from '@lucide/svelte/icons/settings';
	import { Button } from '@repo/ui/button';
	import * as Dropdown from '@repo/ui/dropdown-menu';
</script>

<Dropdown.Root>
	<Dropdown.Trigger>
		{#snippet child({ props })}
			<Button variant="ghost" {...props}>Open menu</Button>
		{/snippet}
	</Dropdown.Trigger>
	<Dropdown.Content align="center" class="p-0">
		<Dropdown.Header class="sticky top-0 border-b p-2">
			<span class="px-2 text-sm font-medium">Account</span>
		</Dropdown.Header>
		<div class="p-2">
			<Dropdown.Item>
				<PencilIcon aria-hidden="true" />
				Edit profile
			</Dropdown.Item>
			<Dropdown.Item>
				<SettingsIcon aria-hidden="true" />
				Settings
			</Dropdown.Item>
			<Dropdown.Sub>
				<Dropdown.SubTrigger>More actions</Dropdown.SubTrigger>
				<Dropdown.SubContent>
					<Dropdown.Item>
						<CopyIcon aria-hidden="true" />
						Duplicate
					</Dropdown.Item>
				</Dropdown.SubContent>
			</Dropdown.Sub>
		</div>
		<Dropdown.Footer class="sticky bottom-0 border-t p-2">
			<Dropdown.Item variant="destructive">
				<LogOutIcon aria-hidden="true" />
				Sign out
			</Dropdown.Item>
		</Dropdown.Footer>
	</Dropdown.Content>
</Dropdown.Root>
