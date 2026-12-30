<script lang="ts">
	import FolderIcon from '@lucide/svelte/icons/folder';
	import HomeIcon from '@lucide/svelte/icons/house';
	import SettingsIcon from '@lucide/svelte/icons/settings';
	import * as Sidebar from '@repo/ui/sidebar';
	import { TooltipProvider } from '@repo/ui/tooltip';

	const items = [
		{ label: 'Home', icon: HomeIcon },
		{ label: 'Projects', icon: FolderIcon },
		{ label: 'Settings', icon: SettingsIcon }
	];
</script>

<TooltipProvider>
	<Sidebar.Provider keyboardShortcuts={false}>
		<div class="bg-card w-full max-w-lg overflow-hidden rounded-lg border">
			<div class="border-b p-2">
				<Sidebar.Trigger />
			</div>
			<div class="overflow-x-auto">
				<div class="flex h-56 min-w-max">
					<Sidebar.Root>
						<Sidebar.Scroller>
							<Sidebar.Container>
								<Sidebar.Content>
									<Sidebar.Group>
										<Sidebar.GroupLabel>Workspace</Sidebar.GroupLabel>
										<Sidebar.Menu>
											{#each items as item (item.label)}
												<Sidebar.MenuItem>
													<Sidebar.MenuButton
														aria-label={item.label}
														tooltipContent={item.label}
														isActive={item.label === 'Home'}
													>
														<item.icon aria-hidden="true" />
														<span
															class="group-data-[open=false]/sidebar:sr-only"
															>{item.label}</span
														>
													</Sidebar.MenuButton>
												</Sidebar.MenuItem>
											{/each}
										</Sidebar.Menu>
									</Sidebar.Group>
								</Sidebar.Content>
							</Sidebar.Container>
						</Sidebar.Scroller>
					</Sidebar.Root>
					<div class="min-h-56 min-w-32 p-4">
						<p class="text-muted-foreground text-sm">Your workspace</p>
					</div>
				</div>
			</div>
		</div>
	</Sidebar.Provider>
</TooltipProvider>
