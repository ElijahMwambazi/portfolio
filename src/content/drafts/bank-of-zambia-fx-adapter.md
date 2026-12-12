---
title: "Building a Market Data Adapter for Zambia's Exchange Rates"
slug: bank-of-zambia-fx-adapter
description: "How ZM Terminal reads the Bank of Zambia's published USD/ZMW rates without floats, local-time guesswork, or silent fallbacks, how it selects the official rate slots, and what the adapter's tests are designed to catch."
category: "Bitcoin & Finance"
tags: ["fastapi", "python", "fx", "zambia", "testing"]
featured: false
draft: true
---

> **Author review note, not for publication.** Written from the `zm-terminal` source and tests (adapter introduced in commit `dcbffca`; claims rechecked against `main` at `cb2c29a` on 2026-12-12, after the slot-selection policy, persistence, history and frontend were added). Items marked **[AUTHOR TO PROVIDE]** are things only you can supply; open questions are in the review checklist at the end. Delete this note and the review checklist before publishing.

## The problem

ZM Terminal is a Zambia-first market terminal. It now covers kwacha exchange rates, Treasury bills and bonds, fuel, agriculture, energy, and global oil, copper and Bitcoin context, but the first instrument wired up end to end was USD/ZMW, using the Bank of Zambia (BoZ) as the source. This note is about that adapter.

The project's README sets one rule that shaped everything below: the application deliberately does not display fabricated market prices. If the adapter cannot establish a trustworthy rate, the right answer is an error, not a plausible number.

## Constraints

- **An official source, not a vendor feed.** The adapter reads machine-readable data published by the BoZ, with the request URL kept in configuration (`BOZ_USD_RATES_URL`).
- **Awkward row shape.** Each observation carries `buying`, `mid_rate` and `selling` as strings, plus a `time` field that is not a timestamp but an HTML fragment containing a `<time datetime="...">` element and human-readable text.
- **Money values.** These are rates quoted to four decimal places in the test fixture. Floating point is the wrong tool for a value other code will multiply and compare.
- **The live quote must not depend on the database.** The adapter has to answer when PostgreSQL or OpenBB is unavailable. Successful quotes are now persisted, but persistence is best effort: if saving fails, the live quote is still returned.

## Architecture and decisions

The application API (FastAPI) exposes `GET /api/v1/fx/USDZMW`. The route calls a small service module, `services/boz.py`, which fetches and validates the upstream payload and returns a typed `FxQuote`. OpenBB sits behind the same API for other data, but this adapter does not depend on it. The same parsing and selection rules are reused by a manual historical backfill job, so a row cannot be accepted live and rejected in history, or the other way round.

A few decisions did most of the work.

**Rates stay decimal strings from end to end.** The parser accepts a rate only if it matches a plain decimal pattern, converts it with `Decimal`, and never goes through `float`. The response model serialises `buy`, `mid` and `sell` as JSON strings. One test feeds in a rate with 30 decimal places and asserts it survives parsing and serialisation unchanged.

**Timestamps come from the machine-readable attribute, never the display text.** The adapter parses the HTML fragment with Python's `HTMLParser`, requires exactly one `<time>` element with a `datetime` attribute, and requires that attribute to be an explicit UTC timestamp (`Z` or `+00:00`). The visible text is ignored, and a test replaces it with "untrusted display text" to prove that. The display text is local Africa/Lusaka time (UTC+2) with no zone attached: a row stamped `07:30:00Z` is shown as `09:30`. Parsing that text would mean assuming a time zone; the attribute removes the guess.

**The symbol means ZMW per USD, without inversion.** The upstream labels the pair ZMW/USD. The application symbol `USDZMW` represents the same number, and the code does not invert it.

**Only rows in an official slot are selected.** The source publishes about three observations per business day, at 07:30, 10:30 and 13:30 UTC (09:30, 12:30 and 15:30 in Lusaka). The adapter accepts only rows in those UTC hours (`OFFICIAL_SLOT_UTC_HOURS`) and takes the newest valid timestamp among them, regardless of row order. The same rule applies to live quotes and to history; that is this project's choice, not something the source documents. There is no fallback to other hours, so a payload with no in-slot row fails with a safe 502. A valid row outside the slots is *not selected*, not called invalid. The rule selects; it does not diagnose. Off-slot rows are excluded by policy, not by a statistical outlier test.

## Implementation details

Validation is strict by design. Every row is validated before one is selected, so a malformed older row cannot be skipped over to find a nicer one. The rules, each covered by a test:

- identical duplicate rows at the same timestamp collapse to one;
- two rows at the same timestamp with different rates raise an error, at either index;
- a bad timestamp fails the whole payload even if other rows are valid;
- a valid row outside the official slots is not selected, and a payload with no in-slot row fails;
- malformed decimals, missing fields, an empty array or a changed overall shape all fail;
- reversing the row order gives the same result.

Staleness is a separate, explicit judgement. A quote is `stale` when its observation is more than 96 hours older than the retrieval time. The code comments call this an application heuristic that tolerates weekends and some holiday gaps, not a BoZ publication guarantee and not a holiday calendar. Tests pin the boundary: exactly 96 hours is fresh, 96 hours plus one second is stale. Stale quotes still return HTTP 200 with `stale: true`, so the caller decides what to do with them. An observation in the future, or any naive (timezone-less) datetime, raises rather than being treated as fresh.

Upstream failures are translated at the route:

| Condition | Response |
|---|---|
| Request timeout (10 s, no retries) | `504`, "Bank of Zambia request timed out" |
| HTTP error, connection error, non-JSON content type, invalid data | `502`, "Bank of Zambia data unavailable or invalid" |

A test injects errors whose messages contain internal host details and private payload text, and asserts the response body contains only the fixed safe message.

Persistence came later and follows the same rule of never silently choosing. Each successful quote is written to `fx_rates` as exact `NUMERIC` values with `observed_at`, `retrieved_at`, `source` and `source_url`, keyed on pair, observation time and source. A new key is inserted. Identical values are a no-op, compared numerically so `19.8` equals `19.8000`. Different values for an existing key are never overwritten: the live quote is returned unsaved and only a generic warning is logged. Raw BoZ responses are never stored.

## Challenges and trade-offs

- **Failing loudly versus staying up.** Rejecting a whole payload for one bad row makes the endpoint less available. I chose that because a quietly chosen older rate is worse than an error in a financial display. **[AUTHOR TO PROVIDE: whether you actually weighed a "best effort" mode, and what pushed you to strict.]**
- **No caching.** Every live request goes to the BoZ, one request per user action, with no background polling. That keeps the data honest and the code simple, but it adds latency and load, and a BoZ outage is an outage of the live quote. Stored history is still served from PostgreSQL.
- **Detecting a conflict is not resolving it.** When a stored row disagrees with a new observation for the same key, the stored row is kept and the live quote is returned unsaved. There is no reconciliation tool yet.
- **A heuristic freshness window.** 96 hours is a judgement, not a fact about BoZ publishing. It will mislabel in unusual calendar stretches.
- **Dependence on page structure.** The adapter parses an HTML fragment inside JSON. If the site changes that shape, the endpoint will fail with a 502, which is the intended behaviour, but it still needs someone to notice and fix it.

## Lessons learned

**[AUTHOR TO PROVIDE]** These should be your own words. What the code and tests support as starting points:

- Treat display text as untrusted even when the source is official.
- Decide what "stale" means in code and test its boundary, rather than leaving it implicit.
- Offline fixtures with a mocked HTTP transport let the whole adapter be tested without touching the BoZ, PostgreSQL or OpenBB.

## Current limitations and next steps

- History from this source only starts on 2026-01-22, which is as far back as the JSON view serves. Official monthly averages from 2014 are a separate dataset with their own table, not a backfill of this one.
- The BoZ's redistribution and commercial-use terms have not been reviewed, so the data is for personal, local use.
- Imports are manual. There is no scheduler, and freshness is still the 96-hour flag rather than the newer shared freshness contract.
- Tests: the API suite, including the adapter, route and backfill tests, passed in CI on `main` at `cb2c29a` (2026-12-12). It was not re-run locally for this revision.

**Since the first version of this note:** the endpoint is shown in the terminal (a dashboard card and an `FX USDZMW` detail view with a chart), quotes are stored, a bounded manual backfill fills history, and the official-slot rule replaced "newest row across all hours".

---

## Review checklist (delete before publishing)

- [ ] **Review flag: upstream support and usage terms.** The adapter reads an undocumented website endpoint, not a documented or contractual API, and nothing in the repository records that the Bank of Zambia permits or supports programmatic use. Check its terms of use and whether the endpoint is intended for this before describing it, linking it or publishing the endpoint shape.
- [ ] Confirm the BoZ endpoint and attribution are fine to describe publicly.
- [ ] Confirm the local-time explanation of the display text (07:30Z shown as 09:30 Lusaka) matches what you have seen on the live site.
- [ ] State clearly whether you checked the BoZ's terms of use before describing how its published data is read. Do not add endpoint URLs, response shapes or details of how the website itself works unless their permitted use is confirmed.
- [ ] Add your own lessons and any real-world incidents.
- [ ] Test claim: CI green on `main` at `cb2c29a` (2026-12-12); not re-run locally. Re-run before publishing if the code changes.
- [ ] Sources: `apps/api/app/services/boz.py`, `apps/api/app/services/fx_store.py`, `apps/api/app/jobs/backfill_usdzmw.py`, `apps/api/app/schemas/fx.py`, `apps/api/app/api/router.py`, `apps/api/tests/test_boz.py`, `apps/api/tests/test_fx.py`, `apps/api/tests/test_backfill.py`, README ("Bank of Zambia USD/ZMW backend", "Source-selection policy"), `docs/CURRENT_STATE.md`.
