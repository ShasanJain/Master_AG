"""CLI entrypoint for AEO-Pulse engine (invoked directly or via Next.js BFF)."""

from __future__ import annotations

import argparse
import json
import sys

from .analyzer import compare_reports, run_audit
from .ssrf import UnsafeUrlError
from .store import delete_audit, get_audit, list_audits, save_audit


def main() -> int:
    parser = argparse.ArgumentParser(description="AEO-Pulse CLI Engine")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_audit = sub.add_parser("audit")
    p_audit.add_argument("--url", required=True)
    p_audit.add_argument("--cwv", action="store_true")
    p_audit.add_argument("--no-save", action="store_true")

    p_cmp = sub.add_parser("compare")
    p_cmp.add_argument("--primary", required=True)
    p_cmp.add_argument("--competitor", required=True)
    p_cmp.add_argument("--cwv", action="store_true")

    p_hist = sub.add_parser("history")
    p_hist.add_argument("--limit", type=int, default=30)
    p_hist.add_argument("--id", type=int, default=None)
    p_hist.add_argument("--delete-id", type=int, default=None)

    args = parser.parse_args()
    try:
        if args.cmd == "audit":
            report = run_audit(args.url, check_cwv=args.cwv)
            if not args.no_save:
                report.update(save_audit(report))
            print(json.dumps(report))
        elif args.cmd == "compare":
            p = run_audit(args.primary, check_cwv=args.cwv)
            c = run_audit(args.competitor, check_cwv=args.cwv)
            p.update(save_audit(p))
            c.update(save_audit(c))
            print(json.dumps(compare_reports(p, c)))
        elif args.cmd == "history":
            if args.delete_id is not None:
                ok = delete_audit(args.delete_id)
                print(json.dumps({"deleted": args.delete_id, "ok": ok}))
            elif args.id is not None:
                item = get_audit(args.id)
                if not item:
                    print(json.dumps({"error": "Audit not found"}))
                    return 2
                print(json.dumps(item))
            else:
                print(json.dumps({"items": list_audits(limit=args.limit)}))
        return 0
    except UnsafeUrlError as exc:
        print(json.dumps({"error": str(exc), "code": "UNSAFE_URL"}))
        return 2
    except Exception as exc:
        print(json.dumps({"error": str(exc), "code": "ENGINE_ERROR"}))
        return 1


if __name__ == "__main__":
    sys.exit(main())
