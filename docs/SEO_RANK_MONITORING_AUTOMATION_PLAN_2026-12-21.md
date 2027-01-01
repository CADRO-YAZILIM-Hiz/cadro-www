# SEO Rank Monitoring and Opportunity Automation Plan

**Date:** 21 December 2026  
**Status:** Proposed implementation plan; no cloud resources or production integrations approved  
**Scope:** Daily localized SERP monitoring, Google Search Console reporting, competitor-page snapshots, analysis, and human-reviewed recommendations for CADRO

## 1. Executive recommendation

Build this as a small, private SEO data service alongside the existing static website—not as code or a dashboard embedded in the public site. Keep the website's current publishing and deployment workflows independent from data collection.

For an initial production version:

- Use an Azure Functions timer-triggered ingestion job for the modest daily workload. Move page inspection to a separate Container Apps Job only if crawl volume or runtime makes the function unsuitable.
- Use a SERP API vendor for localized, device-specific organic results. Do not scrape Google search result pages directly.
- Use the Google Search Console API for CADRO's own search performance. Treat it as aggregated first-party data, not a substitute for a location-specific rank tracker.
- Store normalized observations and analysis inputs in Azure Database for PostgreSQL Flexible Server; store versioned provider responses and page snapshots in private Azure Blob Storage with lifecycle/retention rules.
- Run deterministic comparisons before sending compact, evidence-linked summaries to a Microsoft Foundry model. The model proposes and prioritizes opportunities; it never edits or publishes website content.
- Put the dashboard behind organizational authentication. Deliver alerts to an approved Teams channel or email only after an owner selects the destination.

This plan does not assume an Azure subscription, region, budget, SERP vendor, notification channel, or production credential is already available.

## 2. Current repository fit

- CADRO's production website is a static site. The repository has no root `package.json` or application backend.
- `.github/workflows/daily-blog-publish.yml` already runs a daily scheduled publishing job. It has write access to the repository and must remain separate from SEO data collection; the monitoring job must not inherit permission to commit or publish website changes.
- `.github/workflows/deploy-www.yml` deploys the static website and copies root-level Markdown files into the deploy folder. Keep this plan and future operational documentation under `docs/`, and put the dashboard/service in a separately controlled application folder or repository.
- `SEO_PHASE3_GSC_OPPORTUNITIES.md` requires a fresh, explicitly reviewed GSC baseline before changing metadata. `SEO_GEO_DEGERLENDIRME_VE_PLAN_2026-12-21.md` notes that current GSC and CWV data still need to be obtained; `SEO_BASELINE_2026-12-04.md` is historical, not a live baseline.
- `AI_CLAIM_REGISTRY.md` requires evidence and human review for public AI claims. This monitoring system must follow the same evidence-first rule and must not turn model suggestions into product or SEO claims.

## 3. Proposed architecture

```text
Keyword catalog + approved locales/devices
                 |
      Daily scheduled collector
        Azure Functions timer
          /             \
    SERP API       Search Console API
          \             /
     validation, normalization, provenance
                 |
    PostgreSQL + private Blob snapshots
                 |
 deterministic rank/GSC/page-change analysis
                 |
     Foundry evidence-grounded summary
                 |
 authenticated dashboard + approved alerts
                 |
      human-reviewed content ticket
                 |
 existing review, CI, and website deploy
```

### Component responsibilities

| Component | Responsibility | Guardrail |
|---|---|---|
| Keyword catalog | Keyword, intent, locale, country, language, device, target URL, owner, cadence, and active state | Version changes; no silent locale/device substitutions |
| SERP adapter | Request and normalize organic results and SERP features from an approved provider | Provider, request parameters, credits, and response time recorded; honor contract and quotas |
| GSC adapter | Retrieve CADRO property performance by date/query/page/country/device/search type | OAuth/service identity with read-only access; preserve aggregation and privacy limitations |
| Scheduler/orchestrator | Start daily collection, checkpoint work, retry transient failures, and report partial failures | Idempotency key per source + date + keyword + locale + device; no overlapping unbounded runs |
| PostgreSQL | Queryable normalized observations, keyword mappings, daily metrics, recommendations, and review decisions | Managed identity where supported, private networking where practical, encrypted backups |
| Blob Storage | Restricted raw provider responses and optional sanitized competitor-page snapshots | No public access; explicit lifecycle, data minimization, and access logging |
| Analyzer | Calculate movement, visibility, new/lost URLs, feature changes, GSC trends, and content diffs | Distinguish zero from missing/partial data; compare only matching measurement configurations |
| Foundry summarizer | Explain evidence, rank candidate opportunities, and produce structured recommendations with source IDs | No personal data; constrained output schema; validate every claim against retrieved evidence |
| Dashboard/alerts | Show trends, provenance, freshness, failures, costs, and review states | Authentication, role-based access, and explicit notification opt-in |
| Human review | Accept, reject, or edit a proposed action and record rationale | No direct model-to-repository, CMS, or production deployment path |

## 4. Data model and collection rules

### Minimum entities

1. **KeywordTarget** — `keyword_id`, query, search intent, locale, country/market, language, device, target URL, owner, active state, created/updated timestamps.
2. **SerpRun** — provider, provider request ID, requested/observed timestamps, measurement configuration, status, result count, API-credit estimate, error category.
3. **SerpResult** — run ID, rank, result URL, normalized host, title/snippet as returned, result type, SERP-feature identifiers.
4. **GscMetric** — property, date, query/page/country/device/search appearance dimensions when requested, clicks, impressions, CTR, average position, extraction timestamp.
5. **PageSnapshot** — URL, fetched timestamp, HTTP status, canonical, title, headings, content hash, selected structured-data/technical signals, fetch policy and outcome.
6. **Recommendation / ReviewDecision** — evidence references, proposed action, priority and confidence, rationale, status, reviewer, decision timestamp, and comments.

Store measurement time, source, locale, country, language, device, and provider for every observation. Preserve raw values separately from normalized values. Never combine a mobile result with desktop history or compare different locations/providers as if they were a single continuous rank series.

### Source-specific constraints

- **SERP:** Select an API vendor only after comparing coverage for Turkey and CADRO's target markets, device/location fidelity, historical access, rate limits, allowed retention, support, and estimated monthly credits. Define a provider interface so a vendor can be replaced without changing the dashboard data contract.
- **Search Console:** Treat GSC as aggregated performance and coverage context, not exact daily localized rankings. Query finalized date ranges, record data freshness, and do not interpret omitted or anonymized query rows as zero. GSC's API may return only top rows and is constrained by Search Console's internal limits; persist approved exports/observations because the API is not a historical warehouse.
- **Competitor pages:** Fetch only a capped set of public URLs returned by the SERP source. Respect robots directives, site terms, rate limits, and a conservative fetch budget. Do not bypass access controls, crawl authenticated areas, or retain unnecessary page text. Prefer storing hashes and extracted signals over full page copies.
- **No-data handling:** Represent unavailable, delayed, sampled, anonymized, provider-error, and genuine zero observations distinctly. Do not issue a rank-loss alert from a failed or incomplete collection run.

## 5. Analysis and recommendation behavior

### Deterministic analyses (source of truth)

- Daily rank and URL movement by an unchanged measurement configuration.
- New/lost result URLs and host visibility/share-of-voice trends.
- SERP-feature appearance/disappearance.
- GSC clicks, impressions, CTR, and average-position trends by selected dimensions.
- Candidate query-to-page mismatch or multiple CADRO URLs appearing for the same query.
- Competitor-page title, heading, FAQ, content-scope, canonical, and selected technical-signal changes.
- Ingestion completeness, stale inputs, provider/API failures, and estimated usage.

Thresholds should be configurable per keyword group and should require adequate observations and data freshness. Begin with dashboards and digest notifications; enable threshold alerts only after an owner reviews false positives over an agreed pilot period. A GSC position change is not evidence by itself that a page edit caused the change.

### Foundry output contract

The model receives only the minimum relevant, non-personal evidence and returns validated structured output:

- `summary`
- `opportunity_type`
- `priority`
- `confidence`
- `evidence_ids`
- `observed_change`
- `suggested_review_action`
- `uncertainties`
- `human_review_required` (always `true` for content or site changes)

Reject outputs with missing evidence IDs, unsupported numeric claims, invalid fields, or recommendations that cannot be traced to collected records. Keep deterministic metrics separate from generated explanation. Log model/deployment version, prompt-template version, input evidence IDs, output, and validation status subject to the retention policy.

## 6. Security, privacy, and operational controls

- Use managed identity for Azure resource-to-resource access where supported; keep SERP credentials and any Google OAuth material in Azure Key Vault. Never place secrets in Git, workflow logs, prompts, or the static site.
- Grant the GSC identity read-only access to the exact Search Console property. Confirm the service identity is authorized by the property owner before the pilot.
- Separate production and development resources; restrict database and Blob access; enable audit logging, backups, and tested restore procedures.
- Do not send employee, applicant, customer, account, or other personal data to the model. The intended inputs are public SERP/page data and aggregated website performance metrics.
- Review the chosen Foundry model/deployment, region, abuse-monitoring terms, retention settings, and data-processing terms with the organization before sending production data. Do not assume all model offerings have identical data handling.
- Define source-specific retention, deletion, and export rules before production. Suggested starting point: retain normalized daily measurements long enough for year-over-year comparison; retain raw SERP responses and page snapshots for a shorter, explicitly approved period. Set exact periods after vendor terms, cost, and legal review.
- Add alerting for failed or partial runs, credential expiry, quota/credit exhaustion, stale GSC data, and storage/database capacity. A missing collection must never appear as a successful zero result.

## 7. Dashboard and content-change workflow

The dashboard should first answer:

1. Which keyword/market/device changed, and compared with which prior observation?
2. Is the source complete and fresh enough to trust?
3. Did the result URL or SERP feature change?
4. What does GSC show for the corresponding query/page over an explicitly selected date range?
5. What changed on the competing page, and when was it observed?
6. Which recommendation is model-generated versus deterministic, and what evidence supports it?
7. Who reviewed the suggestion and what was decided?

An accepted recommendation becomes a ticket or review item with evidence links and a proposed change. A developer/editor applies changes through the existing repository review and CI workflow. Publishing remains the existing authorized process; there is no automatic write-back, commit, merge, or deployment from the monitoring system.

## 8. Delivery phases and acceptance gates

### Phase 0 — Decisions and access (before implementation)

- Confirm target keyword volume, markets, languages, devices, measurement time zone, and daily run window.
- Select the SERP provider and approve its terms, data retention, and monthly usage budget.
- Confirm Azure subscription, preferred region, data residency requirements, and resource owner.
- Select PostgreSQL versus Azure SQL only if organizational standards require SQL Server; default this design to PostgreSQL for a compact relational workload.
- Confirm Search Console property access, exact reporting dimensions, and notification channel.
- Agree who can see competitor snapshots, approve content recommendations, and own incidents.

**Gate:** Named owners and approved access/vendor/cost decisions; no credentials in repository.

### Phase 1 — Read-only data proof (small pilot)

- Implement provider adapters and a small, representative keyword set.
- Collect SERP observations and GSC metrics without touching the website or sending model inputs.
- Write normalized observations and restricted raw snapshots.
- Validate idempotency, retries, partial-run reporting, data freshness, and source attribution.

**Gate:** Repeated scheduled runs produce stable, reproducible records; incomplete runs are visible; provider usage is within the approved pilot budget.

### Phase 2 — Deterministic dashboard and alerts

- Add time-series views, URL/feature changes, GSC trends, and competitor page-change summaries.
- Add authentication/roles and operational-health views.
- Begin with a daily digest. Enable configurable threshold alerts only after a false-positive review.

**Gate:** A reviewer can trace every displayed metric to its source and measurement configuration; failed data is never shown as a valid zero.

### Phase 3 — Foundry opportunity summaries

- Add retrieval of approved evidence, a versioned prompt and JSON schema, and strict output validation.
- Compare summaries with deterministic results; collect reviewer accept/reject decisions and false-positive reasons.
- Keep all recommendations in a review queue.

**Gate:** Every material statement has evidence IDs; invalid/unsupported output is rejected; no code, CMS, or deployment credentials are available to the model path.

### Phase 4 — Controlled operational rollout

- Expand keywords and markets in measured batches.
- Review costs, vendor coverage, freshness, alert quality, and snapshot retention monthly.
- Only consider integrations with the publishing workflow after a separate security and owner approval; even then, preserve human review and the repository's existing CI gates.

**Gate:** Named operational owner, runbook, restore test, access review, retention policy, and documented approval trail.

## 9. Success measures

Measure operational quality before claiming SEO impact:

- Scheduled-run completion and per-source completeness.
- Freshness by source and market; percentage of observations with complete provenance.
- SERP provider credits/cost per keyword-market-device set.
- GSC API errors, latency, and stale-data rate.
- Competitor fetch count, failure rate, and robots/terms compliance.
- Alert precision and reviewer acceptance/rejection reasons.
- Time from detected signal to reviewed decision.
- Changes in GSC clicks/impressions/CTR and tracked SERP visibility over pre-agreed windows, segmented by query, page, market, and device.

Do not promise ranking gains, attribute changes causally without a controlled method, or use AI-generated summaries as evidence of a search-engine ranking factor.

## 10. Decisions required to proceed

1. How many keywords and markets should the pilot cover, and which languages/devices/locations matter?
2. Which SERP API vendor and monthly budget are acceptable?
3. Is an Azure subscription and region already selected, and are there data-residency constraints?
4. Can a read-only service identity be added to the CADRO Search Console property?
5. Should alerts go to Teams, email, or only the dashboard initially?
6. Who owns approval of recommendations, and which content/site changes are explicitly out of scope?

## References

- Repository context: `SEO_PHASE3_GSC_OPPORTUNITIES.md`, `SEO_BASELINE_2026-12-04.md`, `SEO_GEO_DEGERLENDIRME_VE_PLAN_2026-12-21.md`, `AI_CLAIM_REGISTRY.md`, `.github/workflows/daily-blog-publish.yml`, `.github/workflows/deploy-www.yml`.
- [Search Analytics: query — Google Search Console API](https://developers.google.com/webmaster-tools/v1/searchanalytics/query)
- [Timer trigger for Azure Functions — Microsoft Learn](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-timer)
- [Data, privacy, and security for Foundry Models — Microsoft Learn](https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/openai/data-privacy)
