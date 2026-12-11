# Test Report

Tested on 2026-12-04 with automated Chromium tests on a local web server.
Other browsers, real phones and the live GitHub Pages site were not tested.

| # | Test case | Expected result | Status |
|---|---|---|---|
| 1 | Submit empty registration | All 7 fields show errors | Pass |
| 2 | Register valid customer | Saved, then Login opens | Pass |
| 3 | Register two-letter name | Name is accepted | Pass |
| 4 | Register duplicate username | Rejected | Pass |
| 5 | Change password after confirming | Mismatch shown at once | Pass |
| 6 | Log in with wrong password | Error shown | Pass |
| 7 | Open survey while logged out | Redirects to Login | Pass |
| 8 | Log in with valid details | Survey opens | Pass |
| 9 | Submit completed survey | Thank-you and feedback ID | Pass |
| 10 | Submit blank survey with spaces | All 6 questions flagged | Pass |
| 11 | Log out in another tab | Open survey returns to Login | Pass |
| 12 | Use an expired session | Redirects to Login | Pass |
| 13 | Create admin passphrase | Correct totals shown | Pass |
| 14 | Set From date after To date | Warning shown | Pass |
| 15 | Export data | Valid JSON, no passwords or hashes | Pass |
| 16 | Refresh dashboard | Data remains | Pass |
| 17 | View all pages at 360px | No sideways page scrolling | Pass |
| 18 | Register with damaged storage | Error shown, data not overwritten | Pass |
| 19 | Check scripts and file paths | No script errors or missing files | Pass |

## Bugs found and fixed

| Bug | Fix |
|---|---|
| Two-letter names were rejected | Minimum name length changed to 2 (`register.js`) |
| Changing the password did not immediately flag the old confirmation | Confirmation is re-checked while typing (`register.js`) |
| Survey stayed open after logout in another tab | Session is re-checked on storage and page-show events (`survey.js`) |
| Reversed date range gave no explanation | Warning added (`dashboard.js`) |
