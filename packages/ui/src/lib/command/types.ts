import type { Snippet } from 'svelte';
import type { HTMLInputAttributes } from 'svelte/elements';
import type { DialogHandle } from '@jannabiforever/headless-ui/dialog';
import type {
	CommandItem as HeadlessCommandItem,
	CommandMatcher,
	ListEdge,
	ListEntries,
	ListGroup,
	ListItemOf
} from '@jannabiforever/headless-ui/command';

/** One command. Add your own fields: they stay typed in the `item` snippet and in `onchoose`. */
export type CommandItem<Value extends string | number = string | number> =
	HeadlessCommandItem<Value> & {
		/** Shown at the end of the row, such as `⌘P`. It is only text: listen for the keys yourself. */
		readonly shortcut?: string | undefined;
	};

export type CommandEntry = CommandItem | ListGroup<CommandItem>;
export type CommandItemOf<Entry extends CommandEntry> = ListItemOf<Entry, CommandItem>;

/** What the inline menu and the dialog share. */
export interface CommandBaseProps<Item extends CommandItem> {
	/** Names the text field and the list for a screen reader. */
	label: string;
	/** Shown, and read out, when no command matches. */
	empty: string;
	/** Text to show while more commands are on their way. Leave it out when they are all there. */
	loading?: string | undefined;
	placeholder?: string | undefined;
	/** Draws a command, before its shortcut. The default is its label. */
	item?: Snippet<[command: Item]> | undefined;
	/** By default the best match in the label or keywords. Use `() => 'start'` if a server searches. */
	matcher?: CommandMatcher<Item> | undefined;
	/** What the arrow keys do at the ends. `wrap` by default. */
	edge?: ListEdge | undefined;
}

type InputProps = Omit<
	HTMLInputAttributes,
	| 'aria-label'
	| 'children'
	| 'disabled'
	| 'form'
	| 'list'
	| 'name'
	| 'placeholder'
	| 'readonly'
	| 'required'
	| 'role'
	| 'size'
	| 'type'
	| 'value'
>;

/** Other attributes go to the text field. */
export interface CommandProps<Entry extends CommandEntry>
	extends InputProps, CommandBaseProps<CommandItemOf<Entry>> {
	/** Commands, or groups of them. */
	commands: readonly Entry[];
	onchoose: (command: CommandItemOf<Entry>) => void;
	/** The text in the field. */
	query?: string | undefined;
}

export interface CommandDialogProps<Item extends CommandItem> extends CommandBaseProps<Item> {
	/** From `Dialog.use<void, YourCommand>()`. Its `open()` gives back the chosen command. */
	of: DialogHandle<void, Item>;
	/** Commands, or groups of them. */
	commands: ListEntries<NoInfer<Item>>;
	/** Names the button that closes the dialog. A touch screen has no Escape key. */
	closeLabel: string;
	/** Runs with the text to search for, and with '' when the dialog closes. It opens empty. */
	onsearch?: ((query: string) => void) | undefined;
	class?: string | undefined;
}
