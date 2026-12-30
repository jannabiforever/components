import { untrack } from 'svelte';
import { SvelteMap } from 'svelte/reactivity';
import { createRovingGroup } from '../roving/index.js';
import { rovingRules, selects, type TabsCause, type TabsRules } from './rules.js';

type Part = 'trigger' | 'panel';

/** One set of tabs. `Value` is every tab it has, so a misspelled tab does not compile. */
export class TabsHandle<Value extends string> {
	/** The selected tab. Set it to select another. */
	value: Value = $state()!;
	readonly #rules: () => TabsRules;
	readonly #ids = {
		trigger: new SvelteMap<Value, string>(),
		panel: new SvelteMap<Value, string>()
	};
	/** Moves focus between the triggers. Used by `Tabs.Trigger`. */
	readonly group = createRovingGroup(() => rovingRules(this.#rules()));

	constructor(initial: Value, rules: () => TabsRules) {
		this.value = initial;
		this.#rules = rules;
	}

	get rules() {
		return this.#rules();
	}

	/** Used by `Tabs.Trigger`, which knows whether it is disabled. */
	act(cause: TabsCause, value: Value) {
		if (selects[this.rules.activation][cause]) this.value = value;
	}

	/** The id of a mounted trigger or panel, so that neither ever points at a missing element. */
	idOf(part: Part, value: Value) {
		return this.#ids[part].get(value);
	}

	/** Called in an effect by each part. Returns what to run when it unmounts. */
	mount(part: Part, value: Value, id: string) {
		const ids = this.#ids[part];
		untrack(() => ids.set(value, id));
		return () => {
			// Without keys, an `{#each}` can hand this value to another part before this runs.
			if (untrack(() => ids.get(value)) === id) ids.delete(value);
		};
	}
}

/**
 * Call it while a component initialises.
 *
 * ```ts
 * const tabs = Tabs.use<'account' | 'password'>('account', () => ({
 *   orientation: 'horizontal', activation: 'automatic', ends: 'wrap', disabledItems: 'skip'
 * }));
 * ```
 */
export function useTabs<Value extends string>(initial: Value, rules: () => TabsRules) {
	return new TabsHandle<Value>(initial, rules);
}
