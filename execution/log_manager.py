import argparse
import json
import sys

from execution_ledger import (
    create_execution,
    query_executions,
    record_event,
    update_execution,
)


def format_terminal():
    res = query_executions(range_key="all", limit=20)
    logs = list(reversed(res["records"][:15]))
    terminal_output = "Jack-Prime Execution Ledger [Canonical Stream]\n================================================\n"

    if not logs:
        terminal_output += "[No execution records recorded yet]\n"
        return {"output": terminal_output}

    for log in logs:
        timestamp = log.get("timestamp", "")
        agent = log.get("agent") or "SYSTEM"
        skill = log.get("skill") or "UNKNOWN"
        status = log.get("status") or "UNRECORDED"
        val = log.get("validation_status") or "UNVERIFIED"
        eid = log.get("execution_id")

        terminal_output += f"[{timestamp}] [{eid}] [{agent}] {skill} -> EXEC:{status} VAL:{val}\n"
        if log.get("error_message"):
            terminal_output += f"  ├─ error: {log['error_message']}\n"
        elif log.get("duration_ms") is not None:
            terminal_output += f"  ├─ duration_ms: {log['duration_ms']}\n"

    terminal_output += "\n[Awaiting next instruction...]\n"
    return {"output": terminal_output}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Jack Canonical Mission & Execution Log Manager")
    parser.add_argument("--mode", choices=["read", "write", "update", "event", "terminal"], required=True)
    parser.add_argument("--payload", type=str, help="JSON payload for write/update/event")
    parser.add_argument("--range", default="all", choices=["24h", "7d", "30d", "all"])
    parser.add_argument("--status", default=None)
    parser.add_argument("--agent", default=None)
    parser.add_argument("--skill", default=None)
    parser.add_argument("--search", default=None)
    parser.add_argument("--limit", type=int, default=200)
    args = parser.parse_args()

    if args.mode == "read":
        data = query_executions(
            range_key=args.range,
            status=args.status,
            agent=args.agent,
            skill=args.skill,
            search=args.search,
            limit=args.limit,
        )
        print(json.dumps(data["records"]))

    elif args.mode == "write":
        if not args.payload:
            print(json.dumps({"error": "Missing payload"}))
            sys.exit(1)
        payload = json.loads(args.payload)
        created = create_execution(
            mission_name=payload.get("mission_name") or payload.get("mission"),
            user_command=payload.get("user_command") or payload.get("command"),
            agent_name=payload.get("agent_name") or payload.get("agent"),
            skill_name=payload.get("skill_name") or payload.get("skill"),
            model=payload.get("model"),
            provider=payload.get("provider"),
            status=payload.get("status") or "QUEUED",
            parent_execution_id=payload.get("parent_execution_id"),
            attempt_number=int(payload.get("attempt_number") or 1),
            retry_count=int(payload.get("retry_count") or 0),
            validation_status=payload.get("validation_status") or "UNVERIFIED",
            metadata=payload.get("metadata"),
            execution_id=payload.get("execution_id") or payload.get("id"),
        )
        print(json.dumps(created))

    elif args.mode == "update":
        if not args.payload:
            print(json.dumps({"error": "Missing payload"}))
            sys.exit(1)
        payload = json.loads(args.payload)
        eid = payload.get("execution_id") or payload.get("id")
        if not eid:
            print(json.dumps({"error": "Missing execution_id"}))
            sys.exit(1)
        updated = update_execution(
            execution_id=eid,
            status=payload.get("status"),
            end_time=payload.get("end_time"),
            duration_ms=payload.get("duration_ms"),
            prompt_tokens=payload.get("prompt_tokens"),
            completion_tokens=payload.get("completion_tokens"),
            model=payload.get("model"),
            provider=payload.get("provider"),
            error_message=payload.get("error_message"),
            output_location=payload.get("output_location"),
            validation_status=payload.get("validation_status"),
            retry_count=payload.get("retry_count"),
            metadata=payload.get("metadata"),
            event_type=payload.get("event_type"),
        )
        print(json.dumps(updated or {"error": "Execution not found"}))

    elif args.mode == "event":
        if not args.payload:
            print(json.dumps({"error": "Missing payload"}))
            sys.exit(1)
        payload = json.loads(args.payload)
        record_event(
            execution_id=payload["execution_id"],
            event_type=payload["event_type"],
            actor=payload.get("actor"),
            details=payload.get("details"),
        )
        print(json.dumps({"ok": True}))

    elif args.mode == "terminal":
        print(json.dumps(format_terminal()))
