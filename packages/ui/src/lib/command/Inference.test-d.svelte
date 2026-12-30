<!-- Type tests for what a caller gets without writing any types. Never rendered. -->
<script lang="ts">
	import { useDialog } from '../dialog/index.js';
	import { Command, CommandDialog, type CommandItem } from './index.js';

	const commands = [
		{ value: 'calendar', label: 'Calendar', emoji: '📅' },
		{ label: 'Settings', items: [{ value: 'billing', label: 'Billing', emoji: '💳', shortcut: '⌘B' }] }
	] as const;

	type Page = CommandItem<'home' | 'about'> & { readonly href: string };
	const palette = useDialog<void, Page>();
	const pages: Page[] = [{ value: 'home', label: 'Home', href: '/' }];
	const texts = { label: 'Commands', empty: 'None' };
	export const chosen = async () => (await palette.open())?.href satisfies string | undefined;
</script>

<Command
	{...texts}
	{commands}
	matcher={(command, query) => (command.emoji === query ? 'start' : 'none')}
	onchoose={(command) => command.value satisfies 'calendar' | 'billing'}
>
	{#snippet item(command)}{command.emoji satisfies string}{/snippet}
</Command>
<Command
	{...texts}
	commands={[
		{ value: 1, label: 'One' },
		{ label: 'More', items: [{ value: 2, label: 'Two' }] }
	]}
	onchoose={(command) => command.value satisfies 1 | 2}
/>
<CommandDialog {...texts} of={palette} commands={pages} closeLabel="Close">
	{#snippet item(page)}{page.href satisfies string}{/snippet}
</CommandDialog>
<CommandDialog {...texts} of={palette} commands={[{ label: 'Pages', items: pages }]} closeLabel="Close" />

<!-- @ts-expect-error not one of the values -->
<Command {...texts} {commands} onchoose={(command) => command.value === 'profile'} />
<!-- @ts-expect-error `yes` is not a place where the text was found -->
<Command {...texts} {commands} matcher={() => 'yes'} onchoose={() => {}} />
<!-- @ts-expect-error what to do with a command -->
<Command {...texts} {commands} />
<!-- @ts-expect-error what to say when nothing matches -->
<Command label="Commands" {commands} onchoose={() => {}} />
<!-- @ts-expect-error a page needs its own fields too -->
<CommandDialog {...texts} of={palette} commands={[{ value: 'home', label: 'Home' }]} closeLabel="Close" />
<!-- @ts-expect-error a touch screen has no Escape key -->
<CommandDialog {...texts} of={palette} commands={pages} />
