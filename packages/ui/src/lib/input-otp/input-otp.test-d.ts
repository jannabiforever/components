// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { InputOtpProps } from './index.js';

({ groups: [3, 3], name: 'code', 'data-testid': 'otp' }) satisfies InputOtpProps;
({ groups: [4], allow: 'letters', oncomplete: (code) => code.length }) satisfies InputOtpProps;

// @ts-expect-error how many slots there are has to be said
({}) satisfies InputOtpProps;
// @ts-expect-error at least one group
({ groups: [] }) satisfies InputOtpProps;
// @ts-expect-error a group has at least one slot
({ groups: [3, 0] }) satisfies InputOtpProps;
// @ts-expect-error a list, even for one group
({ groups: 6 }) satisfies InputOtpProps;
// @ts-expect-error not a set of characters
({ groups: [6], allow: 'hex' }) satisfies InputOtpProps;
// @ts-expect-error a number would lose the zeros at the start
({ groups: [6], value: 123456 }) satisfies InputOtpProps;
// @ts-expect-error the length is the sum of `groups`
({ groups: [6], maxlength: 4 }) satisfies InputOtpProps;
// @ts-expect-error `allow` decides the pattern
({ groups: [6], pattern: '[0-9]*' }) satisfies InputOtpProps;
