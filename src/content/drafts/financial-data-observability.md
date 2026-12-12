---
title: "Observability for Financial Data: Knowing When a Source Fails"
slug: financial-data-observability
description: "How ZM Terminal separates freshness decisions from stored evidence: a pure freshness contract, an append-only ledger of source checks and import results, and the first four importers that write to it."
category: "Engineering"
tags: ["observability", "postgresql", "python", "data-engineering", "zambia"]
featured: false
draft: true
---

> **Author review note, not for publication.** Written from `zm-terminal` `main` at `cb2c29a` (2026-12-12), covering merged PRs #45 to #50: `docs/design/market-data-freshness.md`, `docs/design/market-data-observability.md`, `app/services/data_freshness.py`, `app/services/data_observability.py`, migration `018_market_data_observability.sql` and the four producer jobs. Items marked **[AUTHOR TO PROVIDE]** need your own words. Delete this note and the checklist before publishing.

## The problem

ZM Terminal fills its history with manual import jobs. Each dataset had grown its own idea of "stale": 96 hours for USD/ZMW, 21 days for a Treasury-bill auction, a month count for copper and oil, a number of seconds for Bitcoin, a "newest month" note for fuel, and deliberately nothing for government bonds.

Those flags answer one question: how old is the newest thing we hold? They cannot answer the questions that matter when something goes wrong:

- Did anyone check the source recently?
- Did the check succeed, find nothing, or fail?
- Does the source have something newer than what was stored?
- Did the last import finish, fail, or never finish?

## Two slices: a contract and a ledger

The work landed in two deliberately separate pieces.

**The freshness contract (PR #45)** is a pure, provider-neutral evaluator. It performs no HTTP, database, filesystem or scheduler work. Its vocabulary is `FRESH`, `LATEST_PUBLISHED`, `MARKET_CLOSED`, `STALE`, `UPDATE_MISSED` and `UNAVAILABLE`, and it returns a structured reason with every result. When it cannot make a claim, it returns no freshness value and a reason, rather than picking a status to fill the field.

**The observability ledger (PR #46)** is PostgreSQL storage for the evidence the contract needs. The design document puts the boundary in one line: the ledger records what happened, never what it means. No table, column or view stores a freshness state.

## Evidence, not verdicts

Freshness is computed when it is needed, from the ledger's evidence plus the stored observations, a policy and the current time:

```text
evaluate_freshness(policy, DatasetState(latest persisted observation, ingestion timestamps), latest SourceCheck, now=...)
```

Keeping verdicts out of storage means a policy change never leaves stale verdicts in the database, and there is no `current_status` table to drift from the evidence behind it.

## Source checks are not imports

The ledger separates two kinds of event, because they can happen independently. A source can be checked without importing anything, and an import can run from evidence that is already local.

- **Source checks**: one row per completed check. The state is `success`, `no_publication` or `error`. A success stores the source's latest observation identity. An error stores a bounded, machine-readable code.
- **Ingestion attempts and results**: an attempt is written *before* persistence starts, and at most one terminal result (`success` or `error`) is written afterwards. A result row copies the attempt's start time, and a composite foreign key pins that copy to the real attempt, so the database enforces `finished_at >= started_at` without a trigger.

A few rules carry most of the meaning:

- **`ERROR` is never `NO_PUBLICATION`.** Failing to read a source is not evidence that the source is empty.
- **`NEVER_CHECKED` is the absence of rows.** It cannot be stored. When a pair has no checks, the read helper returns `NEVER_CHECKED` rather than inventing an event.
- **An open attempt is not a failure.** An attempt without a result might still be running, or its process might have died. There is no watchdog yet, so the ledger keeps `started_at` and leaves the decision to a future policy.
- **A success can be a no-op.** If every row was already stored, the result is still `success`.
- **The latest check is decided by `checked_at`, never by insertion time.** Ties break on the row id.

## Making the evidence trustworthy

- **Typed identities.** The source's latest observation is stored in typed columns per kind (instant, date, month, quarter, year or ordinal), never as one serialised string. CHECK constraints require that every column outside the kind is NULL. The CASE expression is wrapped in `COALESCE(..., false)`, because a CHECK that evaluates to NULL passes.
- **No free text.** Error codes must match a dot-separated lowercase grammar of at most 64 characters, such as `source.http_error` or `store.conflict`. The grammar alone rejects messages, URLs and payload fragments. There is no column for stack traces, response bodies or connection strings.
- **Insert-only for every role.** Row and statement triggers reject UPDATE, DELETE and TRUNCATE, even for the admin role during ordinary DML. The application role gets SELECT and INSERT only.
- **The same grammar in two languages.** The key and error-code patterns are enforced in Python and in SQL, and a test asserts that the two copies are identical.

## The first four producers

PRs #47 to #50 made four existing manual importers write evidence. All four record nothing on `--dry-run`, which stays database-free.

| PR | Importer | Dataset / source key | What a successful check records |
|---|---|---|---|
| #47 | IMF copper | `copper.monthly` / `imf.pcps` | the newest month in the IMF series |
| #48 | Bitstamp BTC/USD daily | `btc.usd.daily` / `bitstamp.ohlc` | the newest completed UTC daily candle reached by forward pagination |
| #49 | World Bank Brent/WTI | `oil.benchmarks.monthly` / `worldbank.pink_sheet` | the newest month in which Brent or WTI actually has a value |
| #50 | ERB fuel archive | `fuel.prices.monthly` / `erb.pump_wholesale_archive` | the newest pricing month with at least one usable observation |

Each row hides a semantic decision. The source's latest observation is what the *source* offers, not the range the operator asked to import, so `--from` and `--to` narrow only what is stored. For oil, a workbook row without a Brent or WTI value does not count as a publication. For both oil and fuel, `published_at` is left NULL, because the workbook's "Updated on" date and the website's file-upload date are not trustworthy publication instants.

Instrumenting the importers also exposed gaps in the adapters themselves. Fixes merged alongside the producers include treating malformed Bitstamp JSON and out-of-range timestamps as the adapter's own `source.invalid_response`, rejecting grammatically valid but impossible month keys in the oil workbook, and handling malformed media dates in the fuel archive, which previously could win the archive selection by string ordering.

## What is not built yet

The design is explicit about what this slice does not do:

- No dataset uses the freshness contract yet. The existing staleness flags remain authoritative.
- There is no dataset-health API, UI indicator, scheduler, source polling or automatic ingestion.
- Other importers, including the fuel build-up PDF importer, do not write to the ledger yet.
- Choosing between two providers of the same dataset is future work. Each `(dataset, source)` pair is an independent stream of evidence.

## Challenges and trade-offs

- **Evidence before features.** Building storage with no API or UI means none of this is visible in the terminal yet. The benefit is that the first dataset-health view will rest on recorded history rather than assumptions.
- **Semantics per source.** "The latest observation" means something different for a monthly IMF series, a daily exchange candle and a spreadsheet archive. Each producer needed its own explicit definition.
- **[AUTHOR TO PROVIDE]** Why you chose to build the ledger before wiring freshness into any dataset, and what you would do differently.

## Lessons learned

**[AUTHOR TO PROVIDE]** Your own conclusions. Starting points the design supports:

- "We could not read the source" and "the source has nothing new" need different states.
- Storing verdicts invites drift. Storing evidence and deriving verdicts does not.
- Instrumenting a pipeline is a good way to find out what its adapter never handled.

---

## Review checklist (delete before publishing)

- [ ] Add your own reasoning, lessons and trade-offs.
- [ ] Re-check against `main` before publishing; more producers or a dataset-health API may have landed.
- [ ] Sources: `docs/design/market-data-freshness.md`; `docs/design/market-data-observability.md` (sections 2–16 and 20–23); `docs/CURRENT_STATE.md` ("Market data freshness", "Market data observability ledger"); `apps/api/app/jobs/backfill_copper.py`, `backfill_btc.py`, `backfill_oil.py`, `backfill_fuel.py`; PRs #45–#50.
