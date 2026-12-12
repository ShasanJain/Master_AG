# Jack Execution Intelligence — Known Limitations & Scope Notes

Verified as of Phase 9 acceptance testing and full 10-piece QA remediation:

1. **Legacy Seeded Token Records Retained (`seeded_mock`)**
   - `tokens.db` preserves 150 pre-migration `token_usage` rows tagged `usage_source='seeded_mock'`. Live telemetry aggregations exclude these rows by default (`include_mock=False`) and expose the excluded count transparently.

2. **Provider Dollar Cost Tracking**
   - Remote provider rate cards and external billing webhooks are not configured. Non-local providers honestly report `Rate card not configured` (`cost_tracking.available = false`), while `ollama` local runs indicate `$0 API fee` compute status instead of fabricating dollar estimates.

3. **Media Piece QA Status (`10/10` Passing Latest Reviews)**
   - All 10 rendered pieces in `pieces/` have structured `review/report.json` reports ingested into `tokens.db:qa_reviews`, with **10/10 PASS** on latest reviews (`abraham_explainer`, `beehive_fence`, `big_ben_creation`, `damocles`, `galveston_lift`, `great_stink_1858`, `iphone_duo`, `liberty_bell`, `samarra`, `titanic_bulkheads`). Prior failing reviews are preserved in historical `qa_reviews` audit rows alongside the remediated passes.

4. **SHA-256 Skill Lock Integrity (`12/12` OK)**
   - Approved `animate` lock baseline via `python execution/skills_lock_verify.py --approve animate`; all 12 locked skills verify `OK` (`tampered=0`, `missing=0`).

5. **Optional Dependencies & Environment Constraints**
   - `faster_whisper` is not installed in the active Python environment (surfaced as `WARN` under Python Dependency Readiness).
   - Host disk usage remains above 90% threshold (surfaced as `WARN` under Storage Availability).

6. **Skipped Legacy E2E Test**
   - `dashboard/tests/villageos.spec.ts` remains skipped because `/villageos` was deleted from the repository in commit `09b7a569`.
