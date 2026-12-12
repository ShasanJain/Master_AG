# Jack (`Master_AG`) — Canonical Data-Source Map (Phase 1)

This document defines the canonical backend sources, schemas, and API contracts for Jack's telemetry layer. Legacy or duplicate stores remain preserved on disk without deleting historical data until later cleanup/migration phases.

---

## 1. Canonical Data Sources

| Domain | Canonical Source | Legacy / Disconnected Copies (Do Not Pollute Live Metrics) | Producer / Reader | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Token Ledger** | `Master_AG/tokens.db` (`token_usage`, `schema_migrations`) | `dashboard/data/token_usage.json` (mock incremented by legacy `actions/chat.ts`) | `execution/token_tracker.py` | Migrated with `total_tokens`, `execution_id`, `mission_id`, `provider`, `usage_source` (`reported \| estimated \| unavailable \| seeded_mock`), `model_metadata`. Pre-migration 150 mock rows tagged `seeded_mock` and excluded by default. |
| **Vector Memory** | `Master_AG/openmemory.db` (`memories`, `vectors`, ...) | `execution/openmemory.db` (`731` rows), `dashboard/openmemory.db` (`8,619` rows) | `execution/vector_memory.py`, `execution/db_health.py`, `execution/stats_engine.py` | Default `JACK_OPENMEMORY_DB` points to root `Master_AG/openmemory.db`. `db_health.py` updated to target canonical DB (supports `--db` override). |
| **Execution / Mission Logs** | `Master_AG/data/mission_logs.json` | `dashboard/data/mission_logs.json` (read-only fallback in `telemetry_engine.py` & `stats_engine.py`), `dashboard/src/app/incubator/data/mission_logs.json` | `execution/log_manager.py`, `execution/telemetry_engine.py` | Canonical JSON schema enforcement and live execution lifecycle unification completed in Phase 2. |
| **Hardware & Local Services** | Host OS + `psutil` + `nvidia-smi` (optional) + Ollama HTTP `/api/tags` | Client `Math.random()` CPU/RAM walks in `dashboard/src/app/page.tsx` | `execution/system_metrics.py` | Captures real CPU, RAM, disk, uptime, active Jack processes, Ollama status, and NVIDIA GPU metrics (`unavailable` if `nvidia-smi` absent). |
| **Media QA Reports** | `Master_AG/pieces/<name>/` (`piece.json`, `renders/final.mp4`, `review/`) | CLI stdout only (`review.mjs`, `textcheck.mjs`) | `execution/telemetry_engine.py` (`quality`) | Currently reports `UNPARSED_REVIEW_ARTIFACTS` (`availability: "partial"`) when `.jpg` sheets exist without structured `report.json` / `textcheck.json` (structured emission added in Phase 4). |
| **Environment & Config** | `Master_AG/.env` + `dashboard/.env` | Split config keys across both files | `execution/telemetry_engine.py` (`health`), `actions/config.ts` | Health API exposes key names configured only (never values). |

---

## 2. Canonical Telemetry API Contract (`/api/telemetry/*`)

All telemetry endpoints live under `dashboard/src/app/api/telemetry/` and invoke Python execution scripts via `dashboard/src/lib/python.ts` (`execFile`, zero shell interpolation, portable Python discovery).

### Standard Response Envelope
```json
{
  "data": {},
  "source": "string | string[]",
  "lastUpdated": "ISO-8601 UTC timestamp",
  "availability": "available | empty | partial | unavailable | error",
  "error": "optional error message on failure"
}
```

### Endpoints Implemented
- `GET /api/telemetry/overview?range=24h|7d|30d|all`: Combined executions, token usage summary, memory node count, registry count, media QA summary, hardware usage, and cost-tracking availability.
- `GET /api/telemetry/tokens?range=...&model=...&mission=...&includeMock=false`: Historical token ledger summary, daily/monthly buckets, per-model breakdown, prompt/completion/total split, and `reported` vs `estimated` vs `unavailable` attribution.
- `GET /api/telemetry/executions?range=24h|7d|30d|all`: Normalized execution records aggregated from canonical and legacy mission logs without fabricating missing durations or statuses.
- `GET /api/telemetry/resources`: Real CPU, RAM, disk, uptime, GPU (honest unavailability when absent), Ollama tags/online state, and Jack-filtered process list.
- `GET /api/telemetry/quality`: Inventory of `pieces/*/` renders, review sheets, and structured QA availability.
- `GET /api/telemetry/health`: SQLite `PRAGMA integrity_check`, orphan vector count, directory/env readiness, Python/Node/FFmpeg dependency availability, `skills-lock.json` verification, and Ollama reachability.

---

## 3. Portable Python Discovery Order (`dashboard/src/lib/python.ts`)

1. `process.env.JACK_PYTHON_BIN` or `process.env.PYTHON_BIN`
2. Workspace `.venv` / `venv` binary (`Scripts/python.exe` on Windows, `bin/python` on POSIX)
3. Non-WindowsApps `python.exe` / `python3` discovered on `PATH`
4. OS default command (`python` / `python3`)
