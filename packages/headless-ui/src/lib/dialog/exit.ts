/**
 * Keeps an element until the dialog around it has finished its CSS exit transitions, so the look
 * decides how long closing takes. Without any it is removed at once. Focus, `open`'s promise and the
 * rest of the page do not wait, because the dialog is closed already.
 */
export function afterExit(element: Element) {
	return () => {
		const running = element.closest('dialog')?.getAnimations({ subtree: true }) ?? [];
		const ends = running
			.filter((animation) => animation instanceof CSSTransition)
			.map((transition) => Number(transition.effect?.getComputedTiming().endTime ?? 0));
		return { duration: Math.max(0, ...ends) };
	};
}
