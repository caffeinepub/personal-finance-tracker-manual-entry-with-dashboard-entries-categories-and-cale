# Specification

## Summary
**Goal:** Add month-filtered Dashboard and a new month-filtered Reports page, plus entry status/recurring expenses logic, improved dashboard utilities, exports, optional PIN lock, and dark mode.

**Planned changes:**
- Add a Jan–Dec month selector (defaulting to current month) that filters only the Dashboard and the new Reports page, plus a clearly labeled all-time section on the Dashboard that is not affected by month changes.
- Create a Reports page that is month-filtered and includes: an entries list/table for the selected month, a calendar view for the selected month with date drill-down, a Monthly Summary card (income, expenses, savings, net balance), and a simple Income vs Expenses bar chart.
- Add an entry Status field for income/expense entries ("Upcoming" and "Paid/Received"), default safely for existing entries, display status throughout, and apply status logic to calculations (Paid/Received affects balances; Upcoming appears in separate sections where relevant).
- Add recurring expenses support via a "Recurring Expense" checkbox on expense entries (monthly frequency), and auto-generate persisted monthly instances the first time a month is selected/viewed in Dashboard/Reports without creating duplicates.
- Add an expandable Balance Breakdown section on the Dashboard showing: Current money, Savings, Upcoming income, Upcoming expenses.
- Add Dashboard “Quick Add Income” and “Quick Add Expense” buttons that open the add-entry form with the Type preselected.
- Enhance the Calendar UI to highlight today and ensure date click shows entries with amount, type, and status (with friendly empty state).
- Add visual-only upcoming alerts on the Dashboard based on near-due Upcoming entries (no notifications).
- Add Reports export for the currently selected month: Export to CSV and Export to Excel (.xlsx) with columns Date, Type, Category, Amount, Status, Notes.
- Add an optional 4-digit PIN lock stored client-side (localStorage), prompting on open/refresh and blocking access until correct PIN is entered.
- Add a Dark Mode toggle with persisted preference and readable finance-style colors (green income, red expenses, neutral/blue totals), with all user-facing text in English and no emojis.

**User-visible outcome:** Users can switch months to see month-specific dashboards and reports, track entries as upcoming vs paid/received (including recurring monthly expenses), view breakdowns/alerts, export monthly data, optionally lock the app with a PIN, and use a persistent dark theme.
