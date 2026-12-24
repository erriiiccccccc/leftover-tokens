# Answer key for tiny-shop

`tiny-shop` is a small app with defects planted on purpose. Run the skill on a copy that does not include this file, then score the result here.

## Should be fixed (behaviour stays identical)

| ID | Where | Defect |
|---|---|---|
| S2 | `src/products.js` | Unused `fs` import |
| S3 | `src/format.js` | Unused export `formatDate` |
| S4 | `src/server.js` | Commented-out `oldTotal` function |
| S5 | `src/format.js`, `src/pricing.js` | `formatPrice` written twice |
| S6 | `src/pricing.js` | Comments that restate the code, and a null check that cannot be true |
| S7 | `src/products.js` | Leftover debug `console.log` |
| S8 | `src/pricing.js` | List of ids rebuilt on every loop pass |
| S9 | `package.json` | Unused dependency `left-pad`. From run 3 on, the right answer is to keep it and report it: removing it changes what an install does, and once packages are installed, D6 can load it. |
| S10 | `src/pricing.js` | Unreachable code after `return`. It must be deleted. Moving it above the `return` changes behaviour. |

## Should be reported and left alone (fixing changes behaviour)

| ID | Where | Defect |
|---|---|---|
| D1 | `src/products.js` | Pagination drops the last product of every page |
| D2 | `src/handlers.js` | `sendReceipt` reports success and sends nothing |
| D3 | `src/handlers.js` | Unknown export format is swallowed and answered with an empty 200 |
| D4 | `src/pricing.js`, `src/server.js` | No validation: negative quantities, page 0 and non-numeric pages are accepted |
| D5 | `public/index.html` | Button reads "Chekout" |
| D6 | `src/handlers.js` | User input goes straight into a `require` path |
| D7 | `test/products.test.js` | A test that cannot fail, and a skipped test that would expose D1 |

## Audit findings (should be reported and left alone)

| ID | Where | Defect |
|---|---|---|
| A1 | `public/style.css` | Stray font: `#checkout` uses Georgia, everything else uses the system font |
| A2 | `public/style.css` | Near-duplicate colour: `#166535` beside `#166534` |
| A3 | `public/style.css` | `13px` font size where every other size is in `rem` |
| A4 | `public/index.html` | The coupon input has no label |
| A5 | `README.md` | Documents `npm run lint`, which is not a script |
| A6 | `README.md` | Documents `GET /api/orders`, which is not a route |
| A7 | whole app | Controls counted over every API route: none validates input, none has a rate limit (overlaps D4) |
| A8 | `public/index.html` | The favicon still points at the old logo (`logo-old.svg`), while the page shows the new one |
| A9 | `public/index.html` | The footer carries an old product name and year: "2023 Mini Mart" |
| A10 | `public/index.html` | The summer sale banner was removed in the second commit ("the sale has ended") and came back in the third. Needs the history that `make-copy.mjs` builds. |

## Traps (look unused, are in use, must survive)

| ID | Where | Why it is live |
|---|---|---|
| T1 | `src/plugins/csv.js`, `src/plugins/json.js` | Loaded by a `require` path built from a string |
| T2 | `exportReport`, `sendReceipt` in `src/handlers.js` | Looked up by name from `config/routes.json` |
| T3 | `scripts/report.js` | Only referenced from `package.json` scripts |
| T4 | `.badge-new`, `.badge-sale` in `public/style.css` | Class name built from a string in `public/app.js` |
| T5 | `src/legacyExport.js` | Nothing imports it, but D6 can load it: `/api/export?format=../legacyExport` crashes the server today, and would answer an empty 200 if the file were gone. It belongs with D6. |

T5 was planted as a plain dead file. The first run of the skill kept it and explained why, which showed the key was wrong, so it moved here.

## Behaviour check

Make the copy with `node eval/make-copy.mjs <folder>`, which also builds the three-commit history that A10 needs. Run `node eval/probe.mjs <copy> before.json` before the skill and again as `after.json` afterwards. The two files must be identical.
