# Metrics

## North Star: qualified reports per month

A qualified report is a completed report that shows more than $1,000 a month in savings.

It counts the moment both sides get something. The user has found real money, and Meterline has found a team it can help. A visit is worth nothing to either, and counting signups would push us to ask for email too early.

Daily active users would mislead us. Most people need this a few times a year: when the bill jumps, when they launch something, or when prices change. Someone who came back every day would probably mean the first answer wasn't clear.

## Three inputs that drive it

1. **Completion rate:** reports created ÷ visitors who start the form. Target 40%. Token counts are the hardest part, so this tells us whether the description box is working.
2. **Qualified share:** qualified reports ÷ all reports. Target 25%. It measures whether we reach the right people, not whether the page is good.
3. **Visitors per shared report:** new visitors who arrive on a report they didn't create, per report. Target 0.3. This is the growth loop.

We also watch one guardrail: the share of reports that say "already about right". If it falls to zero, the engine is probably overselling.

## What we'd instrument first

The path from first visit to call, as five events: form started, description read (with success, fallback or failure), report created, report opened by someone else, call requested.

The database already holds the second half. Reports, savings and call requests are stored, so the North Star is one SQL query today:

```sql
select date_trunc('month', created_at) as month, count(*)
from reports
where (report->>'monthlySavings')::numeric > 1000
group by 1 order by 1;
```

Form starts and views are not tracked yet. Those come first. We would also count which "Our guess" fields people correct, because that shows where the intake prompt is wrong.

## What would make us change direction

**Fewer than 2% of qualified reports ask for a call, after 200 qualified reports.**

Our plan needs 8%. At 2%, about four in 200 would ask, and at a 20% close rate that is less than one customer. People would be taking the advice and leaving, which means they value the answer but not Meterline's offer.

We would then stop pushing the call and test something else, such as paid monitoring that re-checks the bill whenever prices change.

An earlier warning is a qualified share below 10% after the first 300 reports. That means we have the wrong audience, and a better page wouldn't fix it.
