# Project cleanup

Removed 438 unused or generated files (173.9 MiB) and losslessly packed the repository history.

| Area | Before | After |
| --- | ---: | ---: |
| Working project, excluding Git history | 245.5 MiB | 71.6 MiB |
| Git history | 355.2 MiB | 265.9 MiB |
| Total folder | 600.7 MiB | 337.5 MiB |

Sizes were measured after cleanup and verification, before adding this report and the cleanup commit.

## Removed

- 357 generated previews from dated tests/previews folders.
- 70 generated screenshots and video inspection images from the tests folder.
- One old 89 MiB ZIP copy of the entire project.
- Ten former-theme assets with no references in HTML, CSS, JavaScript, scripts or test sources.

## Retained

- All 51 local dependencies referenced by the current card, including images referenced by loaded stylesheets.
- Every HTML, CSS and JavaScript runtime file, with content hashes unchanged.
- All 53 font/source/license files, the current music, white floral artwork and the A | A WhatsApp preview.
- Older WhatsApp preview images, so previously shared image URLs remain available.
- Preview rendering sources, scripts, regression tests, test input images/fonts, source backups and the preparation PDF.
- All 761 Git objects and all 34 existing commits; branches and reflogs were unchanged by packing. Git integrity verification passed.

Tracked removed files remain recoverable from earlier commits. The three locally modified generated screenshots were also copied outside the project before deletion.

## Verification

- Compared current text, font families, sizes, weights, styles and colors before/after at 390x844 and 1440x900: identical.
- All retained source and asset hashes match the pre-cleanup audit.
- No missing local assets or JavaScript page errors in those browser checks.
- Attendance, guest count, RSVP reset and success/error/partial popups passed at phone sizes. All test database writes were mocked.
- Generated screenshots and exported project ZIPs are now ignored by Git.

History was compressed with [git repack --keep-unreachable](https://git-scm.com/docs/git-repack); no history rewriting or object expiry was performed.
