<script lang="ts">
	import { Button } from '@repo/ui/button';
	import * as Card from '@repo/ui/card';
	import { Input } from '@repo/ui/input';
	import { Label } from '@repo/ui/label';
</script>

<div class="w-full max-w-sm">
	<Card.Root>
		<Card.Header>
			<Card.Title>Profile</Card.Title>
			<Card.Description>Update your account details.</Card.Description>
		</Card.Header>
		<Card.Content>
			<div class="grid gap-4">
				<div class="grid gap-2">
					<Label for="profile-name">Name</Label>
					<Input id="profile-name" value="Alex Morgan" />
				</div>
				<div class="grid gap-2">
					<Label for="profile-email">Email</Label>
					<Input id="profile-email" type="email" value="alex@example.com" />
				</div>
			</div>
		</Card.Content>
		<Card.Footer><Button>Save changes</Button></Card.Footer>
	</Card.Root>
</div>
