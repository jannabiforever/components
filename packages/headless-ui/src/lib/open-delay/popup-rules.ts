/**
 * What a popup adds to the rules of opening on hover and focus. An event either goes to the open
 * delay as `open` or `close`, or says `nothing`, which is written down so that it can be seen.
 */
export type PopupEffect = 'open' | 'close' | 'nothing';

/** Runs the effect that the rules give an event. Only events that are in the rules compile. */
export function runPopupRule<Event extends string>(
	rules: Readonly<Record<Event, PopupEffect>>,
	delay: { open(): void; close(): void },
	event: NoInfer<Event>
) {
	const effect: PopupEffect = rules[event];
	if (effect !== 'nothing') delay[effect]();
}
