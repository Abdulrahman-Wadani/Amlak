# Amlak final Report

Amlak is a web app for owners of chalets and rest houses: one place for their properties, assets, bookings, repairs and money. The MVP is live at [amlak.software](https://amlak.software). This report summarises the results against the Project Charter (Stage 2), the lessons learned, and the team retrospective held on Thursday 3 December 2026.

**Team:** Abdulrahman Ael Wadani (back end and delivery), Abdulwahab Almatrudi (web: owner's side), Azzam al Duyuli (web: operations).

## 1. Results summary

### What the MVP does

One responsive web app serves three roles on desktop and phone, in Arabic (right to left) and English.

| Role | Core functionality |
| --- | --- |
| Manager (owner) | Properties and their assets; worker accounts and assignment to properties; review of repair tickets (assign, set date and estimated cost, approve or reject with a reason); preventive maintenance schedules; bookings calendar with check-in and check-out; expenses with receipt photos; financial reports per property or for all properties; a health dashboard |
| Worker | Sees only the properties assigned to them; reports a fault with photos from the phone; completes a repair with photo proof and the actual cost; manages bookings and check-in; never sees financial data |
| Admin | Users, notifications and announcements, support requests, public web content |

Rules the system enforces:

- Bookings never overlap.
- A repair day is never a booked day. Approving a repair inside a booking cancels the booking and notifies the worker with the guest's details.
- Preventive tickets open themselves on schedule, with email reminders before the due date and alerts when overdue.

### Results against the Project Charter

| Charter objective | Result | Evidence |
| --- | --- | --- |
| Manage projects and assets in one system | **Met** | Properties, assets, workers and their assignment, with a health dashboard |
| Track income and expenses | **Met** | Bookings carry their price as income; expenses are logged with receipts; reports show income, expenses and net profit |
| Estimate future costs and financial needs | **Partly met** | Each repair ticket carries an estimated cost, and preventive schedules show upcoming work. There is no cost forecast over 6 or 12 months yet; it is planned for the next release |
| Provide a simple dashboard | **Met** | Manager and worker home screens, the health dashboard and financial reports |

**Scope.** All in-scope items were delivered except a full future-cost forecast (above). The out-of-scope items stayed out: banking integration, full accounting, payroll and government integration.

**Success criterion.** "The MVP should allow users to manage their assets, record income and expenses, view financial summaries, and estimate future costs through a simple interface." This was met, except for the forecasting part of "estimate future costs".

**Timeline.** The charter planned weeks 5–9 for development, 10–11 for testing and week 12 for the presentation.

| Planned (charter) | Actual |
| --- | --- |
| MVP development, 5 weeks | Sprint 0 (11 Oct – 4 Nov, extended to 3.5 weeks for setup) and Sprint 1 (6 – 20 Nov) |
| Testing, 2 weeks | Sprint 2 (22 Nov – 5 Dec): unit tests merged, end-to-end test done, monitoring added |
| Final presentation | 7 Dec |

### Beyond the charter

The charter described a financial tool for owners. The MVP grew into an operations tool as well:

- worker accounts;
- repairs with photo proof;
- a bookings calendar;
- an admin console;
- full Arabic and English;
- live monitoring in production.

### Key metrics

| Measure | Value |
| --- | --- |
| Must-have user stories (Stage 3) | 26 of 26 delivered; Should and Could items deferred as planned |
| Pull requests | 95 merged (by 2 Dec 2026) |
| Sprint completion | Sprint 0: 13 of 23 issues (57%) · Sprint 1: 42 of 46 (91%) |
| Bugs | 17 logged, 17 fixed, each linked to its PR |
| Automated tests | 229 passing (API 59, web 161, shared 9) |
| Type errors | 0 in all three packages |
| Translation | 853 messages, each in Arabic and English |
| End-to-end API scenarios | 9 of 9 passed |
| End-to-end test of the full product | Done |
| Production | Live on AWS EC2 with HTTPS. Grafana Cloud tracks metrics, logs by request and uptime checks, with 7 email alerts |

The tests, type-error and translation numbers were re-run on `main` on 4 Dec 2026.

### Not yet done

- **CI.** There is no CI on pull requests; the checks are run by hand.
- **Integration tests.** There are none yet across web, API and database.
- **Real users.** All testing was done inside the team. No chalet owner or worker outside the team has used the product yet, so there is no end-user feedback on usability.

## 2. Lessons learned

### What went well, and why

- **Contract first.** The API's zod schemas are shared with the web app and published as OpenAPI at `/api/docs`. The web team built against a fixed contract instead of guessing.
- **Business rules before code.** Rules such as "a repair day is never a booked day" were agreed first, then built and tested. That left few surprises in review.
- **Deploying early.** Production went live in Sprint 1, so features were tested on the real server rather than only on laptops.
- **Strict checks.** Type checking and the translation check found 165 type errors and broken Arabic entries before users could.
- **One PR template and Conventional Commit titles.** Every change was explained and traceable to a Jira issue.
- **Clear split of back end and front end.** After the delays in the first sprint, each member owned a clear area. This is what lifted completion from 57% to 91%.
- **Sharing ideas.** The team said it shared ideas openly, and several product decisions came from discussion rather than from one person.

### Challenges and how they were addressed

| Challenge | How it was addressed | Outcome |
| --- | --- | --- |
| Changing decisions: the team did not stick to one decision or idea | Dedicated meetings to fix the tasks and ideas | Scope settled; Sprint 1 delivered 91% of its plan |
| The web app lagged the API: 10 web stories slipped from Sprint 0 | Sprint 0 extended to 3.5 weeks; responsibilities split by back end and front end; the API owner took over web fixes once the API was done | Every web story closed in Sprint 1 |
| Quality debt found late: 165 type errors, a test setup that ran no tests, about 530 lines of hard-coded Arabic | Dedicated fix PRs in Sprint 1, then unit tests merged in Sprint 2 | 0 type errors, 229 tests, 853 translated messages |
| Screens drifted from the approved design | A full design pass (PRs #76 to #86) and a later design review (PR #93) | Screens match the approved design at 1440 px and 360 px |
| The review rule did not hold: only 25 of 95 merged PRs had another member's approval | Recorded in the Sprint 1 retrospective; "no admin bypass" set as a rule | Not solved; carried into the recommendations |
| Jira statuses fell behind the code | Brought up to date at Sprint 1's close, checked against merged PRs | The board showed real progress only at sprint end |
| No stand-ups, reviews or retrospective meetings during the sprints | Blockers handled in PR comments; written reviews at sprint close; the retrospective meeting on 3 Dec | Problems surfaced late |

### How to improve in future projects

1. **A team lead with the final say.** One person decides when the team cannot agree, so decisions stop changing.
2. **Plan the month on day one.** Agree and assign the whole month's tasks at the start, so everyone knows their work and the order.
3. **CI from the first week.** Linting, type checking, tests and the translation check run on every PR as a required status, so quality debt cannot build up.
4. **No merge without review.** Every PR needs an approval from another member, with no admin bypass.
5. **A weekly rhythm.** Short stand-ups, plus a review and retrospective at the end of every sprint rather than at the end of the project.
6. **Test with real users early.** Put the product in front of a few owners and workers during development, not after it.
7. **Leave time for testing.** Testing was squeezed into the last sprint; integration and device testing should run alongside development.

## 3. Team retrospective highlights

The retrospective was held on Thursday 3 December 2026.

| Question | Key points |
| --- | --- |
| What worked well as a team? | Sharing ideas. Dividing responsibilities between back end and front end after the delays in the first sprint. |
| What challenges did we face, and how were they resolved? | Not sticking to one decision or idea; resolved by holding dedicated meetings to fix the tasks and ideas. |
| How can we improve collaboration in the future? | A strict team lead who makes final decisions. Agree and assign the month's tasks from the first day. |

**Additional points from the project records** (Stage 4 retrospective and GitHub):

- The web app lagged the API early on.
- The review rule was mostly bypassed.
- Jira lagged the code.
- No metings were held during the sprints.

These support the team's own conclusions: the project needed firmer decisions and a fixed rhythm from the start.
