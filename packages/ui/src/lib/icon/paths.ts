/** SVG path data on a 24 by 24 grid, drawn as 2 unit strokes. */
export const paths = {
	'arrow-left': 'M19 12H5M12 5l-7 7 7 7',
	'arrow-right': 'M5 12h14M12 5l7 7-7 7',
	calendar: 'M5 5h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 3v4M16 3v4M4 10h16',
	check: 'M5 12.5l4.5 4.5L19 7.5',
	'chevron-down': 'M6 9l6 6 6-6',
	'chevron-left': 'M15 6l-6 6 6 6',
	'chevron-right': 'M9 6l6 6-6 6',
	'chevron-up': 'M6 15l6-6 6 6',
	'chevrons-up-down': 'M7 9l5-5 5 5M7 15l5 5 5-5',
	dot: 'M12 12h.01',
	ellipsis: 'M5 12h.01M12 12h.01M19 12h.01',
	minus: 'M5 12h14',
	plus: 'M12 5v14M5 12h14',
	search: 'M4 11a7 7 0 1 0 14 0 7 7 0 1 0-14 0M20.5 20.5L16 16',
	x: 'M6 6l12 12M18 6L6 18'
} as const satisfies Record<string, string>;
