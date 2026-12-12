import json
import os
import sys

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
EXEC_DIR = os.path.join(BASE_DIR, "execution")
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)
if EXEC_DIR not in sys.path:
    sys.path.insert(0, EXEC_DIR)

from execution.telemetry_engine import get_health_telemetry


def test_health_checks_structure_and_honesty():
    res = get_health_telemetry()
    assert res["overall_status"] in {"HEALTHY", "DEGRADED", "FAIL", "UNAVAILABLE"}
    assert res["overall_status"] != "OPTIMAL"

    checks = res.get("checks", [])
    check_ids = {c["id"] for c in checks}
    expected = {
        "sqlite_openmemory",
        "sqlite_tokens",
        "vector_database",
        "memory_nodes",
        "skill_registry",
        "skills_lock",
        "python_deps",
        "node_deps",
        "local_llm",
        "api_availability",
        "execution_dir",
        "storage_disk",
    }
    assert expected.issubset(check_ids), f"Missing checks: {expected - check_ids}"

    for chk in checks:
        assert chk["status"] in {"OK", "WARN", "FAIL", "UNAVAILABLE"}
        assert chk["last_checked"].endswith("Z")
        assert isinstance(chk["details"], str) and len(chk["details"]) > 0
        assert isinstance(chk["remediation"], str) and len(chk["remediation"]) > 0

    # Ensure skills_lock did not time out
    assert res["skills_lock"].get("status") in {"ok", "fail", "unavailable"}
    serialized = json.dumps(res)
    assert "AIza" not in serialized
    assert "sk-" not in serialized


if __name__ == "__main__":
    test_health_checks_structure_and_honesty()
    print("test_health_phase6: PASS (all assertions passed)")
