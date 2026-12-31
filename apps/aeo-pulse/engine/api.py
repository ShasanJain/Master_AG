"""FastAPI HTTP server exposing the AEO-Pulse Python analysis engine."""

from __future__ import annotations

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from .analyzer import compare_reports, run_audit
from .ssrf import UnsafeUrlError
from .store import delete_audit, get_audit, list_audits, save_audit

app = FastAPI(title="AEO-Pulse Engine API", version="1.0.0")


class AuditRequest(BaseModel):
    url: str
    check_cwv: bool = False
    check_links: bool = True
    save: bool = True


class CompareRequest(BaseModel):
    primary_url: str
    competitor_url: str
    check_cwv: bool = False


@app.get("/health")
def health():
    return {"status": "ok", "engine": "aeo-pulse-python"}


@app.post("/audit")
def api_audit(req: AuditRequest):
    try:
        report = run_audit(req.url, check_cwv=req.check_cwv, check_links=req.check_links)
        if req.save:
            meta = save_audit(report)
            report.update(meta)
        return report
    except UnsafeUrlError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Audit failed: {exc}") from exc


@app.post("/compare")
def api_compare(req: CompareRequest):
    try:
        primary = run_audit(req.primary_url, check_cwv=req.check_cwv)
        competitor = run_audit(req.competitor_url, check_cwv=req.check_cwv)
        primary.update(save_audit(primary))
        competitor.update(save_audit(competitor))
        return compare_reports(primary, competitor)
    except UnsafeUrlError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Comparison failed: {exc}") from exc


@app.get("/history")
def api_history(limit: int = 30):
    return {"items": list_audits(limit=limit)}


@app.get("/history/{audit_id}")
def api_history_detail(audit_id: int):
    item = get_audit(audit_id)
    if not item:
        raise HTTPException(status_code=404, detail="Audit record not found")
    return item


@app.delete("/history/{audit_id}")
def api_history_delete(audit_id: int):
    if not delete_audit(audit_id):
        raise HTTPException(status_code=404, detail="Audit record not found")
    return {"deleted": audit_id}
