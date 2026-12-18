# American Studies Phase II — Supported Edition

Separate static repository based on the December 17, 2026 revision of the supplied standard Phase II ZIP (American-Studies-Phase-II-Worksheets-2027-main (3).zip). The standard repository is not modified.

## Deploy

1. Create a **new** GitHub repository, for example American-Studies-Phase-II-Supported-2027. Do not replace the standard hub.
2. Extract the delivered ZIP. Upload its **contents** (including index.html, shared/, worksheets/, and rationales/) to the repository root.
3. Configure GitHub Pages for the root of the preferred branch. Use the resulting URL for the supported assignments.
4. Before assigning, open Block 1 on a school Chromebook, confirm the reading controls work with headphones, complete a test run, and confirm the completion record is present in the teacher spreadsheet. Test server restore and a saved progress file. Existing school-network restrictions may block access to GitHub Pages or the reporting endpoint.

## Design

13 blocks in the updated lecture order. 25 Intro and 25 Review questions each, reduced to three choices, no vocabulary. Both include readable short historical passages with optional more detailed curricular readings and browser-based read-aloud controls for readings, question/choices and feedback. No source-link or where-to-find workflow. Read-aloud uses the browser/device speech synthesis capability; if unavailable, use the student's approved assistive technology.

Each assignment has a separate rationale page linked directly from the hub (26 total). These pages describe the learning expectations and instructional reasons for access adjustments; they are not answer keys and have no student records. Because this is a static site, they are not password-protected.

## Mastery and accountability

One answer per item in the first pass, correct or incorrect. All remaining options lock after a response. A deliberate Continue action leads to the next item. After all initial responses, missed items return in correction rounds (one answer per remaining item per round), until 25/25 eventual mastery. There is no hard attempt limit, forced wait, or perfect-run requirement. No separate answer key is published, though client-side scoring necessarily includes answers in HTML.

Tickets preserve the first-attempt score of the current run and the original run; the student name, assignment, start and completion timestamps, total attempts, active/elapsed time, median first-response time, average active question time, fast-response count, and detailed timestamps/timing by question appear. Less than 20/25 first-pass correct and each first response under 3 active seconds are informational indicators only. They do not block completion, prove guessing, or establish misconduct. A new run retains earlier attempts and first scores; it does not erase history.

Visible worksheet time is an estimate, not a measurement of attention. Away time is recorded while the page is open/hidden, not when closed. Elapsed time includes gaps between sessions. Device timestamps and timing are not tamper-proof. Speech speed is adjustable; no timing rule affects students' access to text-to-speech.

## Reporting

The existing Apps Script endpoint from the supplied repository is retained. Supported assignment keys include AS-P2-SUPPORTED- and are distinct from the standard course keys. Course stays American Studies Phase II. Payload maintains the standard fields and adds per-question first-response timestamps, response-time seconds, supported-edition flag and fast-response metrics. Some new metrics may remain only in saved state unless the existing server already persists them or is updated to display them. The local progress file includes full event timing. Actual server receipt is not verified from an opaque no-CORS response. Local saving and progress-file export are available.

No live Apps Script submissions or changes to GitHub were performed. Test data should be used before assigning to students. Do not publish student progress files or IEP data.

## Content and verification

The questions are selected from the supplied corresponding question banks, reduced to three choices and rebalanced. Several overlapping Block 2 prompts and length outliers were revised. All 33 Ohio CS identifiers and the supplied Expectations for Learning are retained in rationale pages. Short readings were adapted from the supplied model curriculum and historic readings; the fuller embedded elaborations use the same supplied text. These are supports proposed for specialist review, not a finding that every student's IEP requires the same accommodations.

Read AUDIT-REPORT.md for verification and limitations.
