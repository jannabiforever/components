// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { FileInputProps, InputProps, NumberInputProps } from './index.js';

declare const files: FileList;

({ type: 'email', value: 'a@b.c', multiple: true, 'data-testid': 'to' }) satisfies InputProps;
({ type: 'date', min: '2026-01-01' }) satisfies InputProps;
({ oninput: (event) => event.currentTarget.selectionStart }) satisfies InputProps;
({ value: null, defaultValue: 1, min: 0, step: 'any', 'data-testid': 'price' }) satisfies NumberInputProps;
({ files, accept: 'image/*', multiple: true, 'data-testid': 'photo' }) satisfies FileInputProps;
({ files: null }) satisfies FileInputProps;

// @ts-expect-error its value is a number, so it is a NumberInput
({ type: 'number' }) satisfies InputProps;
// @ts-expect-error its value is a list of files, so it is a FileInput
({ type: 'file' }) satisfies InputProps;
// @ts-expect-error a checkbox is not a text input
({ type: 'checkbox' }) satisfies InputProps;
// @ts-expect-error the value of a text input is text
({ value: 1 }) satisfies InputProps;
// @ts-expect-error only a file input accepts file types
({ accept: 'image/*' }) satisfies InputProps;
// @ts-expect-error the width fills the container, so size would do nothing
({ size: 20 }) satisfies InputProps;

// @ts-expect-error the value of a number input is a number
({ value: '1' }) satisfies NumberInputProps;
// @ts-expect-error the type is already decided
({ type: 'text' }) satisfies NumberInputProps;
// @ts-expect-error the browser ignores maxlength on a number
({ maxlength: 3 }) satisfies NumberInputProps;

// @ts-expect-error a page cannot choose a file by its name
({ value: 'photo.png' }) satisfies FileInputProps;
// @ts-expect-error an array is not a FileList, and the browser would throw
({ files: [] }) satisfies FileInputProps;
// @ts-expect-error a file input shows no placeholder
({ placeholder: 'Choose a file' }) satisfies FileInputProps;
