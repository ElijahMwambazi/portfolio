---
title: "Testing PostgreSQL Migrations Against Real Failure Cases"
slug: testing-postgresql-migrations
description: "How ZM Terminal tests plain-SQL migrations: a fail-closed guard for disposable databases, throwaway schemas, real application-role logins, temp-table shadowing attacks and re-runnable migrations."
category: "Infrastructure"
tags: ["postgresql", "testing", "migrations", "security", "python"]
featured: false
draft: true
---

> **Author review note, not for publication.** Written from `zm-terminal` `main` at `cb2c29a` (2026-12-12): `apps/api/tests/disposable_db.py`, `test_disposable_db_guard.py`, `test_application_role_privileges.py`, `test_energy_schema_shadowing.py`, migrations 014–018, `.github/workflows/ci.yml` and the README. Items marked **[AUTHOR TO PROVIDE]** need your own words. Delete this note and the checklist before publishing.

## The problem

ZM Terminal's migrations are plain SQL files in `db/init`. PostgreSQL's container runs them automatically only on a fresh volume, so an existing database is migrated by hand. That has two consequences.

1. **Migrations must be safe to run more than once,** and must bring an older database to the same state as a fresh one.
2. **Tests that create and drop objects must never reach the real database.** A mistake there costs data, not just a red test.

The tests below target the failures that matter for those constraints, not only the expected path.

## A guard before any connection exists

Every PostgreSQL integration test gets its URL from one shared guard, `require_test_database_url()`. The decision is made on the *parsed* URL, before any engine or connection is created:

- the driver must be exactly `postgresql+psycopg`, because other drivers interpret URL parameters differently;
- the database name must be non-empty, match `^[a-z0-9][a-z0-9_]*_test$`, and not be the normal `zm_terminal`;
- **no query parameters at all**, because options such as `dbname`, `service` or `host` can silently redirect a connection away from the database the name suggests.

An unset variable skips the tests; an unsafe one fails them. The guard has its own tests, which never create an engine. A static test also fails if any test file brings back a raw string-suffix check instead of using the guard.

## Throwaway schemas and databases

Tests isolate themselves in two ways:

- `isolated_schema()` creates a uniquely named schema such as `t_3f9c…`, points the engine's `search_path` at it, and finishes with `DROP SCHEMA … CASCADE`. Everything a test creates, including tables, views, functions, triggers and sequences, disappears with it.
- The Energy and role tests run in a database created for the session and dropped at the end, with the `public` schema reset before every test.

The README is frank about a remaining sharp edge: older per-feature tests still create and drop tables directly in the `TEST_DATABASE_URL` database, so that URL should only ever point at a database you are happy to lose.

CI runs the whole suite against a PostgreSQL 17 service container whose database is named `zm_terminal_test`, on every pull request and on pushes to `main`.

## Testing as the real application role

Migration 015 creates the role the API connects as. It owns nothing, cannot create objects, and has only the privileges each table needs. The observability tables allow only SELECT and INSERT; the Energy tables add UPDATE on lifecycle-status columns only. Neither allows DELETE or TRUNCATE.

The privilege tests create a randomly named application role, **log in as it over a real connection**, and drop it afterwards. The test module explains why a superuser `SET ROLE` would not do: it would not prove what a real login can do.

Migration 015 is also written to *converge*, not just to add. When re-run, it:

- re-establishes the role's attributes, including `LOGIN`, so an older `NOLOGIN` role becomes usable;
- revokes every role membership;
- clears stored role settings with `ALTER ROLE … RESET ALL`, because a leftover `session_replication_role = replica` would disable triggers for every session;
- revokes schema and database `CREATE`;
- fails closed if the role owns anything or can still create objects in the schema.

Migration 016 sets the role's password without ever putting it on a command line or into SQL text: psql reads it from the container environment with `\getenv` and quotes it itself.

## A real attack: temp-table shadowing

The application role keeps PostgreSQL's default TEMP privilege, and `pg_temp` is searched *before* other schemas for unqualified names. A session could create a temporary table called `energy_publications` and, if a lifecycle function used unqualified names, make it consult spoofed rows.

Migration 014's functions therefore schema-qualify every relation as `public.energy_*`, and pin `SET search_path = pg_catalog, pg_temp` with `pg_temp` last. `test_energy_schema_shadowing.py` logs in as the real application role, creates temp tables shaped like the Energy tables, and proves the spoofed rows are never read. The test module is itself fully schema-qualified, because an unqualified INSERT in the test would hit the temporary shadow.

## Re-runnable migrations with existing data

Migration 018, the observability ledger, shows convergence with data present. Re-running it replaces its named CHECK constraints on existing tables instead of relying on `CREATE TABLE IF NOT EXISTS`, then validates the existing rows. Invalid old evidence makes the migration fail; it never repairs or deletes rows silently.

The tests recreate the *original* constraint contract, insert valid evidence, apply the new migration twice, and check that the evidence survives. Separate tests check that invalid old evidence causes a failure without deletion.

Two smaller cases from the same migration are worth naming:

- **NULL passes a CHECK.** A CASE expression that evaluates to NULL satisfies a constraint, so the shape checks are wrapped in `COALESCE(..., false)`. Without it, a month with a NULL sub-period would have been accepted.
- **Session time zones change rendering.** A valid extreme UTC instant can render as year 0 or 10000 in a local session calendar. Adapter transactions use transaction-local UTC rendering, and tests cover the lower bound with a New York session and the upper bound with a Lusaka one.

## Challenges and trade-offs

- **Plain SQL without a migration tool.** There is no version table or ordering enforcement, so idempotence and convergence have to be designed and tested by hand.
- **Slow, heavy tests.** Real logins, created databases and per-test schema resets cost time. The repository accepts that cost in exchange for testing the real privilege model.
- **[AUTHOR TO PROVIDE]** Which of these failure cases you found by review or testing, as opposed to designing for them up front.

## Lessons learned

**[AUTHOR TO PROVIDE]** Your own conclusions. Starting points the code supports:

- A safety guard should decide on the parsed URL before a connection exists.
- Test privileges with a real login as the role, not a superuser pretending.
- "Re-runnable" needs a test that runs the migration twice over existing data.

---

## Review checklist (delete before publishing)

- [ ] Confirm you are comfortable publishing the temp-table shadowing analysis. It describes a defended attack, not an open one.
- [ ] Add your own lessons and trade-offs.
- [ ] Re-check against `main` before publishing; this draft reflects `cb2c29a`.
- [ ] Sources: `apps/api/tests/disposable_db.py`, `test_disposable_db_guard.py`, `test_application_role_privileges.py`, `test_energy_schema_shadowing.py`, `test_data_observability_db.py`; `db/init/014_energy_generation_vintages.sql`, `015_application_role.sql`, `016_application_role_password.sh`, `018_market_data_observability.sql`; `docs/design/market-data-observability.md` (sections 7 and 7a); README ("Database roles"); `.github/workflows/ci.yml`.
