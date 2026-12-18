# Supported Phase II audit

- 13 blocks in the actual uploaded hub's order; 26 worksheets, 650 questions, 26 rationale pages.
- Each worksheet has exactly 25 questions, 3 distinct choices per question, exactly one keyed answer, unique IDs, and balanced authored answer positions (8/8/9). Runtime shuffles both question and options on fresh runs. No four same-letter streaks in authored banks. (Random runs can naturally have streaks.)
- All content statement identifiers for each block are represented. Rationales list exact Expectations for Learning from the source repository's standards file. This is coverage at the CS level, not independent validation of every subskill or item.
- Each question has a short reading + expanded reading tied to its CS. No external student source navigation / Where to Look. Both assignment types support reading aloud via device speech synthesis; actual voice/audio availability cannot be confirmed.
- No exact repeated prompt across the corresponding Intro and Review. Similar concepts and some closely related scenarios are intentional when assessing the same expectation.
- Length audit measured strict longest/shortest positions per worksheet and revised several extreme outliers. A correct option is strictly longest no more than 7/25 in any worksheet. Shortest reaches 10/25 in one worksheet. Length and option-plausibility outliers can remain; this is a structural audit, not item-by-item historical and accessibility validation. See tests/content-audit.json for counts and ratios.
- All internal links resolve in static validation. JS syntax and core tests passed. Simulated DOM/app integration tests passed for both types: wrong response locks choices, then restore, complete first-pass round, correct later, validate ticket, preserved first score/timing, fresh-run history, payload fields.
- Full browser test is included but was unable to start in this environment: Chromium executable missing from installation. Browser UI/actual TTS, Chromebook compatibility, live Apps Script receipt/server restoration, and student-device behavior remain unverified. Test them before distribution. No live data was transmitted.
- No separate answer key or vocabulary pages, no new hosting/deployment, no changes to source ZIP.

Run python3 tests/audit.py, node tests/core.test.cjs, and node tests/app.test.cjs from repository root. For the optional browser test, install Python Playwright and Chromium locally (adjust executable path if needed), then run python3 tests/browser_test.py; it intercepts the reporting endpoint.
