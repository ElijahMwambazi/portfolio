---
title: "Building Reliable Market Data Pipelines for Zambia"
slug: zambia-market-data-pipelines
description: "How ZM Terminal ingests Zambian official data from structured web data, spreadsheets and PDF bulletins with exact decimals, provenance, conflict detection and all-or-nothing writes."
category: "Engineering"
tags: ["data-engineering", "postgresql", "python", "zambia", "provenance"]
featured: false
draft: true
---

> **Author review note, not for publication.** Written from `zm-terminal` `main` at `cb2c29a` (2026-12-12): the README, `docs/CURRENT_STATE.md`, and the adapters, stores and jobs named in the checklist. Every technical claim is taken from the repository. Items marked **[AUTHOR TO PROVIDE]** need your own words. Delete this note and the checklist before publishing.

## The problem

Zambian market data is official but not packaged for machines. ZM Terminal reads it from very different shapes:

| Source | Format | How ZM Terminal treats it |
|---|---|---|
| Bank of Zambia, USD/ZMW | structured web data | strict row parser; a machine-readable UTC timestamp, never display text |
| Bank of Zambia, T-bills and bonds | structured web data, one record per tender | fields matched strictly per tenor |
| Bank of Zambia, monthly averages | statistical PDF publications | PDF text layer (no OCR); each publication pinned by checksum |
| Energy Regulation Board, fuel | a spreadsheet archive and monthly press statements | spreadsheet parser, with a strict OCR fallback for image-only statements |
| Ministry of Agriculture | monthly bulletins | one verified layout family only; an older layout is deferred |
| World Bank, IMF, Bitstamp | a workbook and two APIs | one adapter each, kept behind the same API |

None of these sources promises a stable schema. The README states the rule that shapes everything else: the terminal never displays fabricated prices. When a pipeline cannot establish a value, the right answer is an error, not a plausible number.

## Principles the code enforces

The repository's development principles are short: never display fabricated prices, preserve the source and observation time, keep Zambian providers first-class instead of forcing them through OpenBB, and keep provider details out of the frontend. In the code these become six habits.

### 1. Exact decimals from parser to browser

A rate is accepted only if it matches a plain decimal pattern. It is converted with `Decimal`, never with `float`. It is stored as PostgreSQL `NUMERIC` and serialised to the browser as a JSON string. One adapter test pushes a 30-decimal-place value through parsing and serialisation and expects it back unchanged.

The monthly FX history shows why this matters. Before the 2013 rebasing, the Bank of Zambia printed old kwacha. The importer divides those values by exactly 1,000 and stores both the canonical value and the printed value, with the printed currency (`ZMK` or `ZMW`) and the divisor. A database constraint enforces `canonical × divisor = printed`, so the conversion can always be audited.

### 2. Provenance on every row

Every observation carries its source and its time. USD/ZMW rows store `observed_at`, a separate `retrieved_at`, `source` and `source_url`. Monthly averages go further, with source series, publication, URL, page and published precision. When the same month appears in several vetted publications, every copy must be numerically identical, and the stored provenance is the earliest publication containing it.

Raw responses are not stored. The repository's provider policy allows normalised storage and disables raw storage unless it is explicitly justified.

### 3. Validate the whole payload before choosing anything

Adapters validate every row first and select a value only afterwards, so a malformed row cannot be skipped to reach a nicer one. Validation failures are scoped deliberately:

- A Treasury-bill tender that fails validation is rejected whole and reported in `skipped_tenders`. On 2026-11-12 the Bank of Zambia published tender 23/2026 with the 182-day values filed again under 273 days. The adapter rejected the tender and fell back to tender 22/2026.
- Government bonds are scoped more finely. A broken tender structure rejects the tender, but a bad ISIN, coupon or yield rejects only that tenor's record, and valid siblings stay usable. Nothing is repaired or trimmed.

### 4. Conflicts are surfaced, never overwritten

The stores share one convention. A new observation is inserted. An identical one is a no-op, compared numerically so that `19.8` equals `19.8000`. A different value for an existing key is a conflict: the batch rolls back and the stored row is kept.

```python
INSERT INTO fx_rates
    (base_currency, quote_currency, observed_at, buy, mid, sell, source, retrieved_at, source_url)
VALUES ('USD', 'ZMW', :observed_at, :buy, :mid, :sell, :source, :retrieved_at, :source_url)
ON CONFLICT (base_currency, quote_currency, observed_at, source) DO NOTHING
```

`ON CONFLICT DO NOTHING` only makes inserts idempotent. The comparison against the stored row happens separately, before commit, and a difference raises `FxConflictError`. The live USD/ZMW endpoint is the one place a conflict does not fail the request: the live quote is returned unsaved, and only a generic warning is logged.

### 5. All-or-nothing writes, and a dry run that touches nothing

The historical USD/ZMW backfill shows the pattern. It splits the requested range into windows of at most 31 days, fetches them sequentially two seconds apart with no retries, and fails if any window reaches the source's 500-row cap, because a full window could be silently truncated. Only after every window validates does it write, in one transaction. Importers never run migrations, and `--dry-run` never opens a database connection.

### 6. Narrow, polite fetching

The monthly-average importer fetches only vetted publications listed in code. It guesses no URLs and crawls no archive: one sequential request each, two seconds apart, HTTPS to the official domain only, no redirects, and a size cap per publication family. Live endpoints make one upstream request per user action, with no background polling.

## What was deliberately left out

The Bank of Zambia offers a "Download historical rates" workbook with history back to 2011. The repository records why it was not used: multiple sheets and pivot tables, Excel floating-point values, a `#VALUE!` column, pre-rebasing values, mixed interbank and retail series, and timestamps without a time zone. An exact, UTC-correct import cannot be derived from it without guessing, so the official monthly averages were built from the PDF publications instead.

## Challenges and trade-offs

- **Strictness costs availability.** Rejecting a whole tender or payload for one bad record means less data on screen. The code makes that trade explicitly and reports what it rejected.
- **Manual imports.** Every historical dataset is filled by a job run by hand. That keeps writes reviewable, but nothing notices automatically when a source moves on. That gap is the subject of the companion note on observability.
- **Heuristics stay labelled as heuristics.** USD/ZMW is `stale` after 96 hours and a T-bill auction after 21 days. Both are documented as application heuristics, not publication guarantees. Government bonds deliberately have no stale flag, because no defensible threshold exists.
- **Rights before reach.** Several datasets are implemented for local/internal use only while rights reviews are pending, and the Bank of Zambia's redistribution terms have not been reviewed.
- **[AUTHOR TO PROVIDE]** Which of these trade-offs were hardest to accept, and any you would now make differently.

## Lessons learned

**[AUTHOR TO PROVIDE]** These should be your own conclusions. Starting points the repository supports:

- Detecting a conflict and resolving it are different features. Only the first exists today.
- A source's display layer (local-time text, pivot tables, image-only PDFs) is a hazard even when the source is official.
- Recording *why* a source was rejected is as useful as the adapter for the source that was accepted.

## Current limitations and next steps

- USD/ZMW history from the JSON view only starts on 2026-01-22. Older history comes from the separate monthly-average dataset.
- Migrations are plain SQL and must be applied manually to existing databases.
- There is no scheduler and no reconciliation tool for stored conflicts.
- LuSE equities remain blocked pending suitable data access.

---

## Review checklist (delete before publishing)

- [ ] Confirm you are comfortable naming each upstream source. Check each source's terms of use before adding any detail about how its website or API is read; this draft deliberately keeps those details general.
- [ ] Confirm the tender 23/2026 example may be described publicly.
- [ ] Add your own lessons and trade-offs.
- [ ] Re-check against `main` before publishing; this draft reflects `cb2c29a`.
- [ ] Sources: `README.md`; `docs/CURRENT_STATE.md` (Treasury Bills, Government Bonds, monthly averages, known limitations); `apps/api/app/services/boz.py`, `fx_store.py`, `boz_treasury.py`, `boz_bonds.py`, `boz_monthly_source.py`, `fx_monthly_store.py`, `provider_policy.py`; `apps/api/app/jobs/backfill_usdzmw.py`, `backfill_fx_monthly.py`; `db/init/013_fx_monthly_published_values.sql`.
