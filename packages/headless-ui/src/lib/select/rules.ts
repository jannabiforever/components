/**
 * What a select does in each state. `Select` runs this table, and `rules/select.md` is written
 * from it, so changing a line here changes both.
 */

export type SelectKind = 'one' | 'many';
export type SelectState = 'closed' | 'open';

/** What can happen in each state. Several inputs can mean the same: see `selectKeys`. */
export type SelectSignals = {
	closed: 'open' | 'openfirst' | 'openlast' | 'letter';
	open: 'move' | 'letter' | 'choose' | 'close' | 'leave';
};

export type SelectStep = {
	readonly to: SelectState;
	/**
	 * Which option is active afterwards. `chosen` is the first chosen one, or else the first option.
	 * `list` leaves it to the list rules in `rules/list.md`.
	 */
	readonly active: 'chosen' | 'first' | 'last' | 'list' | 'none';
	/** Whether the active option is chosen. Nothing else changes the value. */
	readonly choose: boolean;
};

export type SelectRules = {
	readonly [State in SelectState]: { readonly [Signal in SelectSignals[State]]: SelectStep };
};

const closed = {
	open: { to: 'open', active: 'chosen', choose: false },
	openfirst: { to: 'open', active: 'first', choose: false },
	openlast: { to: 'open', active: 'last', choose: false }
} as const;

const open = {
	move: { to: 'open', active: 'list', choose: false },
	letter: { to: 'open', active: 'list', choose: false },
	close: { to: 'closed', active: 'none', choose: false },
	leave: { to: 'closed', active: 'none', choose: false }
} as const;

export const selectRules = {
	one: {
		// Like a native select, typing changes the value without opening the list.
		closed: { ...closed, letter: { to: 'closed', active: 'none', choose: true } },
		open: { ...open, choose: { to: 'closed', active: 'none', choose: true } }
	},
	many: {
		closed: { ...closed, letter: { to: 'open', active: 'list', choose: false } },
		open: { ...open, choose: { to: 'open', active: 'list', choose: true } }
	}
} as const satisfies Record<SelectKind, SelectRules>;

/** The keys that a select handles itself. Other keys go to the list, or stay with the browser. */
export const selectKeys = {
	closed: {
		Enter: 'open',
		' ': 'open',
		ArrowDown: 'open',
		ArrowUp: 'open',
		'Alt+ArrowDown': 'open',
		'Alt+ArrowUp': 'open',
		Home: 'openfirst',
		End: 'openlast'
	},
	open: {
		Enter: 'choose',
		' ': 'choose',
		Escape: 'close',
		'Alt+ArrowDown': 'close',
		'Alt+ArrowUp': 'close'
	}
} as const satisfies {
	readonly [State in SelectState]: Readonly<Record<string, SelectSignals[State]>>;
};
