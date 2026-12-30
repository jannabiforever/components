// A fixed language, so that the server and every browser agree. English uses the Unicode root order.
const collator = new Intl.Collator('en', { numeric: true });

const compare = (a: number | Date, b: number | Date) => (a < b ? -1 : a > b ? 1 : 0);

/**
 * The Unicode root order, which reads digits as numbers: `INV2` is before `INV10`. For the order of
 * one language, use your own, such as `new Intl.Collator('sv').compare`.
 */
export const byText = (a: string, b: string) => collator.compare(a, b);
export const byNumber: (a: number, b: number) => number = compare;
export const byDate: (a: Date, b: Date) => number = compare;
