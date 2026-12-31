# AEO-Pulse — Hybrid AI Answer Engine & Technical SEO Auditor

**AEO-Pulse** is a standalone full-stack SEO + Answer Engine Optimization (AEO/GEO) auditing system combining a **Next.js 16 + TypeScript BFF** (`src/app/`) with a **Python FastAPI + CLI engine** (`engine/`) backed by **SQLite** (`data/aeo_pulse.db`).

---

## Architecture

```mermaid
flowchart LR
    UI["Next.js 16 UI (Port 3002)\nAuditor • Compare • History"] --> BFF["Next.js BFF API (/api/audit, /api/compare, /api/history)"]
    BFF -->|FastAPI HTTP (optional)| API["Python FastAPI (engine/api.py :8008)"]
    BFF -->|Zero-daemon fallback| CLI["Python CLI (engine/cli.py)"]
    API --> CORE["Python AEO/GEO Engine\nssrf.py • robots_llms.py • schema_validator.py • extractability.py • technical_seo.py • fix_generator.py"]
    CLI --> CORE
    CORE --> DB["SQLite (data/aeo_pulse.db)"]
```

---

## 5-Layer AEO/GEO Scoring Model

| Layer | Weight | Signals Evaluated |
|---|---|---|
| **1. Extractability** | `25%` | Visible words, question-style `H2`/`H3` headers, `1–3` sentence direct answer openings, tables/lists, definitions, CSR empty-shell detection |
| **2. Citation Worthiness** | `20%` | Quantified stats density, visible `datePublished`/`dateModified` timestamps, author attribution, external source citations, benchmark/methodology markers |
| **3. Structured Data Depth** | `20%` | Schema.org JSON-LD parsing (`@graph` & nested), required vs recommended property checks (`Organization`, `Person` `sameAs`, `Article`, `Product`, `BreadcrumbList`), restricted type flags |
| **4. AI Accessibility** | `20%` | RFC-9309 specificity parsing on `/robots.txt` for AI crawlers (`GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `CCBot`), `/llms.txt` & `/llms-full.txt` validation, `/sitemap.xml` |
| **5. Technical SEO Foundation** | `15%` | HTTPS, redirect chain, `noindex` (`meta robots` + `X-Robots-Tag`), `rel="canonical"`, `hreflang`, OpenGraph/Twitter tags, title/meta lengths, missing image `alt`, `HEAD->GET` link sampling, security headers, optional Mobile PageSpeed CWV |

---

## Quick Start

### 1. Python Engine & Tests
```bash
cd apps/aeo-pulse
pip install -r engine/requirements.txt
python tests/test_engine.py
```

### 2. Next.js Dashboard (`localhost:3002`)
```bash
cd apps/aeo-pulse
npm install
cmd.exe /c npm run dev
```

### 3. Optional Standalone FastAPI Backend (`localhost:8008`)
```bash
cd apps/aeo-pulse
python -m uvicorn engine.api:app --host 127.0.0.1 --port 8008
# Set AEO_PYTHON_API_URL=http://127.0.0.1:8008 in .env.local to route BFF requests over HTTP
```

---

## Folder Structure

```text
apps/aeo-pulse/
├── engine/
│   ├── ssrf.py              # Public URL + private-IP/DNS SSRF guard + step redirect tracer
│   ├── robots_llms.py       # RFC-9309 per-bot robots.txt parser + /llms.txt spec validator
│   ├── schema_validator.py  # JSON-LD entity & required/recommended property auditor
│   ├── extractability.py    # Direct-answer lead, citation signal & CSR shell analyzer
│   ├── technical_seo.py     # Canonical, noindex, hreflang, OG/Twitter, links, headers, CWV
│   ├── fix_generator.py     # Copy-ready /llms.txt, /robots.txt, JSON-LD & meta fixes
│   ├── analyzer.py          # Weighted 5-layer scorer & competitor delta diffing
│   ├── store.py             # SQLite persistence & longitudinal score deltas
│   ├── api.py               # FastAPI service (/health, /audit, /compare, /history)
│   └── cli.py               # Subprocess CLI entrypoint for zero-daemon Next.js integration
├── src/
│   ├── lib/engine.ts        # Dual-mode FastAPI / execFile CLI bridge & TypeScript contracts
│   ├── components/Navbar.tsx
│   └── app/
│       ├── globals.css      # Tokenized editorial-technical CSS palette
│       ├── page.tsx         # Single-URL Auditor + 5-tab Inspector + Fix Pack + Markdown export
│       ├── compare/page.tsx # Target vs Competitor AEO/GEO delta comparison
│       ├── history/page.tsx # Saved SQLite audit runs & deletion
│       └── api/             # BFF endpoints (/api/audit, /api/compare, /api/history, /api/health)
└── tests/
    ├── test_engine.py       # Unit tests (SSRF, RFC robots, llms.txt, JSON-LD, SQLite, diff)
    └── e2e.spec.ts          # Playwright E2E UI + SSRF API smoke test
```

---

## Engineering Design Decisions (Interview Reference)

- **Why SSRF validation checks every redirect hop:** Checking only the initial URL allows `302 -> http://169.254.169.254` bypasses. `engine/ssrf.py` disables implicit redirects (`allow_redirects=False`), validates every `Location` target against private/loopback/link-local/reserved CIDR blocks, and guards against `http://localhost` and non-HTTP schemes.
- **Why CSR shell risk matters for AEO:** Traditional Googlebot runs headless Chromium, whereas many AI retrieval agents (`ChatGPT-User`, `PerplexityBot`, `ClaudeBot`) parse raw HTML first. Flagging low visible word count paired with high JS payload ratio immediately isolates hydration-hidden content.
- **Why BFF dual-mode (`FastAPI` HTTP + `execFile` CLI fallback):** Keeps local/reviewer startup friction at zero (`npm run dev` alone works cleanly without Docker/supervisord), while allowing horizontal scaling of the Python worker behind `AEO_PYTHON_API_URL` in production.
- **Why honest unavailable states over fallback zeros:** External APIs like PageSpeed Insights can rate-limit or time out; `technical_seo.py` explicitly marks `cwv.available = false` with the failure reason instead of polluting overall scores with fake zeros.
