import argparse
import json
import os
import sys
import urllib.error
import urllib.request

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
try:
    from dotenv import load_dotenv
    load_dotenv(os.path.join(BASE_DIR, ".env"), override=True)
    load_dotenv(os.path.join(BASE_DIR, "dashboard", ".env"))
except Exception:
    pass


def _resolve_ollama_generate_url() -> str:
    raw = (
        os.getenv("OLLAMA_URL")
        or os.getenv("OLLAMA_BASE_URL")
        or "http://127.0.0.1:11434"
    ).strip().rstrip("/")
    raw = raw.replace("http://localhost", "http://127.0.0.1")
    if raw.endswith("/api/generate"):
        return raw
    for suffix in ("/v1", "/api"):
        if raw.endswith(suffix):
            raw = raw[: -len(suffix)]
    return f"{raw.rstrip('/')}/api/generate"


OLLAMA_URL = _resolve_ollama_generate_url()
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL_ADVISOR", "llama3.2:latest")


def ask_ollama(prompt: str, format_json: bool = False, num_predict: int = 700, timeout_sec: int = 75) -> str:
    """Call local Ollama /api/generate bypassing system proxies."""
    payload = {
        "model": OLLAMA_MODEL,
        "prompt": prompt,
        "stream": False,
        "keep_alive": "10m",
        "options": {"num_predict": num_predict, "temperature": 0.3},
    }
    if format_json:
        payload["format"] = "json"

    req = urllib.request.Request(
        OLLAMA_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    try:
        with opener.open(req, timeout=timeout_sec) as resp:
            if resp.status == 200:
                data = json.loads(resp.read().decode("utf-8"))
                return (data.get("response") or "").strip()
    except Exception:
        return ""
    return ""


def _extract_json_object(raw: str) -> dict | None:
    if not raw:
        return None
    text = raw.strip()
    try:
        parsed = json.loads(text)
        return parsed if isinstance(parsed, dict) else None
    except Exception:
        pass
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end > start:
        try:
            parsed = json.loads(text[start : end + 1])
            return parsed if isinstance(parsed, dict) else None
        except Exception:
            return None
    return None


def _normalize_difficulty(val: object) -> str:
    allowed = {"LOW", "MEDIUM", "HIGH", "EXTREME"}
    upper = str(val or "").strip().upper()
    return upper if upper in allowed else "MEDIUM"


def _normalize_tags(raw_tags: object) -> list[str]:
    placeholders = {"SKILL1", "SKILL2", "SKILL3", "TAG1", "TAG2"}
    if not isinstance(raw_tags, list):
        return ["CORE"]
    cleaned = [
        str(t).strip().upper()
        for t in raw_tags
        if isinstance(t, str) and t.strip() and str(t).strip().upper() not in placeholders
    ][:4]
    return cleaned or ["CORE"]


def draft_mission(idea: str = "", explicit_title: str = "", explicit_desc: str = "") -> dict:
    clean_title = explicit_title.strip()
    clean_desc = explicit_desc.strip()
    combined_idea = idea.strip() or (
        f"Title: {clean_title}\nDescription: {clean_desc}" if (clean_title and clean_desc) else (clean_title or clean_desc)
    )
    prompt = (
        "You are an AI mission control system. Convert the input into a structured JSON mission brief.\n"
        "Return ONLY valid JSON with real values (do not copy placeholder words):\n"
        "- title: short 2-5 word title\n"
        "- desc: 1-2 sentence technical summary\n"
        "- tags: 2-4 uppercase technical domain tags (e.g. NEXTJS, PYTHON, SEO)\n"
        "- difficulty: exactly one of LOW, MEDIUM, HIGH, or EXTREME\n"
        "- progress: integer from 0 to 100\n\n"
        f'Input:\n"{combined_idea}"\n'
    )
    parsed = _extract_json_object(ask_ollama(prompt, format_json=True, num_predict=260, timeout_sec=45))
    if parsed and (parsed.get("title") or clean_title) and (parsed.get("desc") or clean_desc):
        try:
            progress_val = max(0, min(100, int(parsed.get("progress") or 50)))
        except Exception:
            progress_val = 50
        return {
            "id": str(int(__import__("time").time() * 1000)),
            "title": clean_title or str(parsed.get("title") or "Untitled Mission"),
            "desc": clean_desc or str(parsed.get("desc") or combined_idea),
            "tags": _normalize_tags(parsed.get("tags")),
            "difficulty": _normalize_difficulty(parsed.get("difficulty")),
            "progress": progress_val,
            "status": "DRAFT",
        }

    tags = ["CORE"]
    idea_lower = combined_idea.lower()
    if "seo" in idea_lower:
        tags.append("MARKETING")
    if "ui" in idea_lower or "design" in idea_lower:
        tags.append("DESIGN")
    if "data" in idea_lower:
        tags.append("DATA")

    fallback_title = clean_title or (" ".join(combined_idea.split()[:4]) + " Protocol*")
    fallback_desc = clean_desc or ((combined_idea[:120] + "...") if len(combined_idea) > 120 else f"{combined_idea} [Heuristic fallback]*")

    return {
        "id": str(int(__import__("time").time() * 1000)),
        "title": fallback_title,
        "desc": fallback_desc,
        "tags": tags,
        "difficulty": "MEDIUM",
        "progress": 50,
        "status": "DRAFT",
    }


def run_council(title: str, desc: str) -> dict:
    """Run all 5 advisors and Chairman synthesis in one fast structured Ollama pass with clean fallback."""
    prompt = f"""You are a 5-advisor LLM Council + Chairman analyzing a technical proposal.
Return ONLY valid JSON matching this exact structure (concise 2-3 sentences per advisor):
{{
  "advisors": {{
    "contrarian": "Specific architectural flaw, hidden bottleneck, or wrong assumption.",
    "firstPrinciples": "Core root problem being solved and clean ground-up framing.",
    "expansionist": "10x upside, adjacent leverage, or missed strategic expansion.",
    "outsider": "What a fresh user/reviewer finds confusing or missing without context.",
    "builder": "First 3 concrete build steps, key stack/tools, and realistic shipping scope."
  }},
  "enrichment": {{
    "refinedDesc": "Polished 1-2 sentence technical summary.",
    "skills": ["NEXTJS", "PYTHON", "OLLAMA"],
    "difficulty": "MEDIUM",
    "confidence": 82,
    "scopeEstimate": "1 week",
    "miniPRD": {{
      "problem": "Exact problem solved.",
      "audience": "Target user or operator.",
      "solution": "Concrete deliverable architecture."
    }},
    "verdict": "One sharp Chairman recommendation sentence."
  }}
}}

Mission Title: "{title}"
Mission Description: "{desc}"
"""
    raw = ask_ollama(prompt, format_json=True, num_predict=750, timeout_sec=80)
    parsed = _extract_json_object(raw)

    adv_in = (parsed or {}).get("advisors") if isinstance((parsed or {}).get("advisors"), dict) else {}
    enr_in = (parsed or {}).get("enrichment") if isinstance((parsed or {}).get("enrichment"), dict) else {}
    prd_in = enr_in.get("miniPRD") if isinstance(enr_in.get("miniPRD"), dict) else {}

    ollama_ok = bool(parsed and adv_in)
    builder_text = str(adv_in.get("builder") or adv_in.get("executor") or "").strip()

    advisors = {
        "contrarian": str(adv_in.get("contrarian") or "").strip()
        or f"[Ollama offline — heuristic] Check single points of failure and scope creep in '{title}'.*",
        "firstPrinciples": str(adv_in.get("firstPrinciples") or "").strip()
        or f"[Ollama offline — heuristic] Focus '{title}' strictly on measurable input->output value first.*",
        "expansionist": str(adv_in.get("expansionist") or "").strip()
        or f"[Ollama offline — heuristic] Modularize '{title}' as reusable API + CLI primitives.*",
        "outsider": str(adv_in.get("outsider") or "").strip()
        or f"[Ollama offline — heuristic] Document setup prerequisites and clear success criteria for '{title}'.*",
        "builder": builder_text
        or f"[Ollama offline — heuristic] 1. Implement core backend logic. 2. Wire API route. 3. Verify with tests.*",
    }
    advisors["executor"] = advisors["builder"]

    enrichment = {
        "refinedDesc": str(enr_in.get("refinedDesc") or "").strip() or f"{desc} [Heuristic fallback]*",
        "skills": enr_in.get("skills") if isinstance(enr_in.get("skills"), list) and enr_in.get("skills") else ["CORE", "NEXTJS", "PYTHON"],
        "difficulty": str(enr_in.get("difficulty") or "MEDIUM").upper(),
        "confidence": int(enr_in.get("confidence") or (80 if ollama_ok else 45)),
        "scopeEstimate": str(enr_in.get("scopeEstimate") or "1 week"),
        "miniPRD": {
            "problem": str(prd_in.get("problem") or "").strip() or f"Solve core workflow bottleneck in {title}.",
            "audience": str(prd_in.get("audience") or "").strip() or "Master_AG operators and reviewers.",
            "solution": str(prd_in.get("solution") or "").strip() or desc,
        },
        "verdict": str(enr_in.get("verdict") or "").strip()
        or ("Proceed with phased implementation and verification gates." if ollama_ok else "Council offline; heuristic enrichment applied.*"),
    }

    return {
        "advisors": advisors,
        "enrichment": enrichment,
        "ollamaAvailable": ollama_ok,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--draft", type=str, help="Idea to draft into a mission")
    parser.add_argument("--title", type=str, help="Explicit mission title for draft")
    parser.add_argument("--desc", type=str, help="Explicit mission description for draft")
    parser.add_argument("--council-title", type=str, help="Mission title")
    parser.add_argument("--council-desc", type=str, help="Mission description")
    args = parser.parse_args()

    if args.draft or args.title or args.desc:
        print(json.dumps(draft_mission(args.draft or "", args.title or "", args.desc or "")))
    elif args.council_title and args.council_desc:
        print(json.dumps(run_council(args.council_title, args.council_desc)))
    else:
        print(json.dumps({"error": "No valid arguments provided"}))
