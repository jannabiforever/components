<!-- Written by tests/pagination.rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Pagination

What `paginate(page, pageCount)` returns. The current page is bold, `…` is a gap, and `-` is nothing.

## Every page of ten

A gap always hides two pages or more. Where it would hide one, that page is shown.

| Page | Of | Shows | Previous | Next |
| --- | --- | --- | --- | --- |
| 1 | 10 | **1** 2 3 4 5 … 10 | - | 2 |
| 2 | 10 | 1 **2** 3 4 5 … 10 | 1 | 3 |
| 3 | 10 | 1 2 **3** 4 5 … 10 | 2 | 4 |
| 4 | 10 | 1 2 3 **4** 5 … 10 | 3 | 5 |
| 5 | 10 | 1 … 4 **5** 6 … 10 | 4 | 6 |
| 6 | 10 | 1 … 5 **6** 7 … 10 | 5 | 7 |
| 7 | 10 | 1 … 6 **7** 8 9 10 | 6 | 8 |
| 8 | 10 | 1 … 6 7 **8** 9 10 | 7 | 9 |
| 9 | 10 | 1 … 6 7 8 **9** 10 | 8 | 10 |
| 10 | 10 | 1 … 6 7 8 9 **10** | 9 | - |

## Few pages

Up to seven pages are all shown.

| Page | Of | Shows | Previous | Next |
| --- | --- | --- | --- | --- |
| 1 | 0 | - | - | - |
| 1 | 1 | **1** | - | - |
| 1 | 2 | **1** 2 | - | 2 |
| 4 | 7 | 1 2 3 **4** 5 6 7 | 3 | 5 |
| 4 | 8 | 1 2 3 **4** 5 … 8 | 3 | 5 |
| 5 | 8 | 1 … 4 **5** 6 7 8 | 4 | 6 |

## A page that does not exist

No page is current. Previous and next lead back to pages that exist.

| Page | Of | Shows | Previous | Next |
| --- | --- | --- | --- | --- |
| 0 | 10 | 1 2 3 4 5 … 10 | - | 1 |
| -5 | 10 | 1 2 3 4 5 … 10 | - | 1 |
| 11 | 10 | 1 … 6 7 8 9 10 | 10 | - |
| 99 | 10 | 1 … 6 7 8 9 10 | 10 | - |
| 2 | 1 | 1 | 1 | - |
| NaN | 10 | 1 2 3 4 5 … 10 | - | 1 |
| 2.5 | 10 | 1 2 3 4 5 … 10 | - | 1 |
