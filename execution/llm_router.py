import argparse
import json
import os
import sys
import time
import urllib.error
import urllib.request
from typing import Any, Dict, List, Optional

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
EXEC_DIR = os.path.dirname(os.path.abspath(__file__))
if EXEC_DIR not in sys.path:
    sys.path.insert(0, EXEC_DIR)

try:
    from dotenv import load_dotenv
    load_dotenv(os.path.join(BASE_DIR, ".env"), override=True)
    load_dotenv(os.path.join(BASE_DIR, "dashboard", ".env"))
except Exception:
    pass

from token_tracker import log_tokens


SUPPORTED_PROVIDERS = ("ollama", "gemini", "openai", "anthropic", "openrouter")


def _no_proxy_opener() -> urllib.request.OpenerDirector:
    return urllib.request.build_opener(urllib.request.ProxyHandler({}))


def _http_json(
    url: str,
    payload: Dict[str, Any],
    headers: Optional[Dict[str, str]] = None,
    timeout: int = 60,
    bypass_proxy: bool = False,
) -> Dict[str, Any]:
    body = json.dumps(payload).encode("utf-8")
    req_headers = {"Content-Type": "application/json"}
    if headers:
        req_headers.update(headers)
    req = urllib.request.Request(url, data=body, headers=req_headers, method="POST")
    opener = _no_proxy_opener() if bypass_proxy else urllib.request.build_opener()
    with opener.open(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _ollama_root() -> str:
    raw = (os.environ.get("OLLAMA_URL") or os.environ.get("OLLAMA_BASE_URL") or "http://127.0.0.1:11434").strip().rstrip("/")
    for suffix in ("/v1", "/api"):
        if raw.endswith(suffix):
            raw = raw[:-len(suffix)]
    return raw.rstrip("/")


def available_providers() -> Dict[str, Dict[str, Any]]:
    """Inspect configured local and paid AI providers without exposing secret values."""
    ollama_url = _ollama_root()
    ollama_online = False
    try:
        req = urllib.request.Request(f"{ollama_url.rstrip('/')}/api/tags", method="GET")
        with _no_proxy_opener().open(req, timeout=2) as resp:
            ollama_online = resp.status == 200
    except Exception:
        ollama_online = False

    return {
        "ollama": {
            "configured": True,
            "reachable": ollama_online,
            "default_model": os.environ.get("OLLAMA_MODEL", "llama3.2:latest"),
            "tier": "local",
        },
        "gemini": {
            "configured": bool(os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")),
            "default_model": os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite"),
            "tier": "paid",
        },
        "openai": {
            "configured": bool(os.environ.get("OPENAI_API_KEY")),
            "default_model": os.environ.get("OPENAI_MODEL", "gpt-4o-mini"),
            "tier": "paid",
        },
        "anthropic": {
            "configured": bool(os.environ.get("ANTHROPIC_API_KEY")),
            "default_model": os.environ.get("ANTHROPIC_MODEL", "claude-3-5-sonnet-latest"),
            "tier": "paid",
        },
        "openrouter": {
            "configured": bool(os.environ.get("OPENROUTER_API_KEY")),
            "default_model": os.environ.get("OPENROUTER_MODEL", "anthropic/claude-3.5-sonnet"),
            "tier": "paid",
        },
    }


def _call_ollama(messages: List[Dict[str, str]], model: str, system: Optional[str], temperature: float, timeout: int):
    url = f"{_ollama_root()}/api/chat"
    full_msgs = ([{"role": "system", "content": system}] if system else []) + messages
    data = _http_json(
        url,
        {
            "model": model,
            "messages": full_msgs,
            "stream": False,
            "options": {"temperature": temperature},
        },
        timeout=timeout,
        bypass_proxy=True,
    )
    content = (data.get("message") or {}).get("content", "")
    pt = data.get("prompt_eval_count")
    ct = data.get("eval_count")
    return content, pt, ct, data.get("model") or model


def _call_gemini(messages: List[Dict[str, str]], model: str, system: Optional[str], temperature: float, timeout: int):
    api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY not configured")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    contents = []
    for m in messages:
        role = "model" if m.get("role") == "assistant" else "user"
        contents.append({"role": role, "parts": [{"text": m.get("content", "")}]})
    payload: Dict[str, Any] = {
        "contents": contents,
        "generationConfig": {"temperature": temperature},
    }
    if system:
        payload["systemInstruction"] = {"parts": [{"text": system}]}
    data = _http_json(url, payload, timeout=timeout)
    cands = data.get("candidates") or []
    parts = ((cands[0].get("content") or {}).get("parts") or []) if cands else []
    content = "".join(p.get("text", "") for p in parts)
    um = data.get("usageMetadata") or {}
    pt = um.get("promptTokenCount")
    ct = um.get("candidatesTokenCount")
    return content, pt, ct, model


def _call_openai_compat(
    base_url: str,
    api_key: str,
    messages: List[Dict[str, str]],
    model: str,
    system: Optional[str],
    temperature: float,
    timeout: int,
    extra_headers: Optional[Dict[str, str]] = None,
):
    full_msgs = ([{"role": "system", "content": system}] if system else []) + messages
    headers = {"Authorization": f"Bearer {api_key}"}
    if extra_headers:
        headers.update(extra_headers)
    data = _http_json(
        f"{base_url.rstrip('/')}/chat/completions",
        {"model": model, "messages": full_msgs, "temperature": temperature},
        headers=headers,
        timeout=timeout,
    )
    choices = data.get("choices") or []
    content = ((choices[0].get("message") or {}).get("content", "")) if choices else ""
    usage = data.get("usage") or {}
    pt = usage.get("prompt_tokens")
    ct = usage.get("completion_tokens")
    return content, pt, ct, data.get("model") or model


def _call_anthropic(messages: List[Dict[str, str]], model: str, system: Optional[str], temperature: float, timeout: int):
    api_key = os.environ.get("ANTHROPIC_API_KEY")
    if not api_key:
        raise RuntimeError("ANTHROPIC_API_KEY not configured")
    payload: Dict[str, Any] = {
        "model": model,
        "max_tokens": 2048,
        "temperature": temperature,
        "messages": [
            {"role": "assistant" if m.get("role") == "assistant" else "user", "content": m.get("content", "")}
            for m in messages
        ],
    }
    if system:
        payload["system"] = system
    data = _http_json(
        "https://api.anthropic.com/v1/messages",
        payload,
        headers={"x-api-key": api_key, "anthropic-version": "2023-06-01"},
        timeout=timeout,
    )
    blocks = data.get("content") or []
    content = "".join(b.get("text", "") for b in blocks if b.get("type") == "text")
    usage = data.get("usage") or {}
    return content, usage.get("input_tokens"), usage.get("output_tokens"), data.get("model") or model


def chat_complete(
    messages: List[Dict[str, str]],
    provider: Optional[str] = None,
    model: Optional[str] = None,
    fallback_providers: Optional[List[str]] = None,
    system: Optional[str] = None,
    temperature: float = 0.3,
    timeout: int = 60,
    execution_id: Optional[str] = None,
    mission_id: Optional[str] = None,
    db_path: Optional[str] = None,
) -> Dict[str, Any]:
    """Route a chat completion across configured local/paid providers and log honest token counts."""
    status_map = available_providers()
    primary = (provider or os.environ.get("JACK_DEFAULT_LLM_PROVIDER") or "ollama").lower()
    chain = [primary] + [p.lower() for p in (fallback_providers or []) if p.lower() != primary]

    errors: List[Dict[str, str]] = []
    for idx, prov in enumerate(chain):
        if prov not in SUPPORTED_PROVIDERS:
            errors.append({"provider": prov, "error": f"Unsupported provider: {prov}"})
            continue
        pinfo = status_map.get(prov, {})
        if not pinfo.get("configured"):
            errors.append({"provider": prov, "error": f"{prov} API key not configured"})
            continue

        chosen_model = model if (idx == 0 and model) else pinfo.get("default_model", "llama3.2:latest")
        t0 = time.perf_counter()
        try:
            if prov == "ollama":
                content, pt, ct, actual_model = _call_ollama(messages, chosen_model, system, temperature, timeout)
            elif prov == "gemini":
                content, pt, ct, actual_model = _call_gemini(messages, chosen_model, system, temperature, timeout)
            elif prov == "openai":
                api_key = os.environ.get("OPENAI_API_KEY", "")
                content, pt, ct, actual_model = _call_openai_compat(
                    os.environ.get("OPENAI_BASE_URL", "https://api.openai.com/v1"),
                    api_key,
                    messages,
                    chosen_model,
                    system,
                    temperature,
                    timeout,
                )
            elif prov == "openrouter":
                api_key = os.environ.get("OPENROUTER_API_KEY", "")
                content, pt, ct, actual_model = _call_openai_compat(
                    "https://openrouter.ai/api/v1",
                    api_key,
                    messages,
                    chosen_model,
                    system,
                    temperature,
                    timeout,
                    extra_headers={"HTTP-Referer": "http://localhost:3000", "X-Title": "Master_AG Jack"},
                )
            else:
                content, pt, ct, actual_model = _call_anthropic(messages, chosen_model, system, temperature, timeout)

            latency_ms = round((time.perf_counter() - t0) * 1000.0, 1)
            has_counts = pt is not None or ct is not None
            usage_source = "reported" if has_counts else "unavailable"
            log_tokens(
                model=actual_model,
                prompt_tokens=pt if has_counts else None,
                completion_tokens=ct if has_counts else None,
                execution_id=execution_id or os.environ.get("JACK_EXECUTION_ID") or None,
                mission_id=mission_id or os.environ.get("JACK_MISSION_ID") or None,
                provider=prov,
                usage_source=usage_source,
                model_metadata={"latency_ms": latency_ms, "fallback_used": idx > 0},
                db_path=db_path,
            )
            return {
                "ok": True,
                "provider": prov,
                "model": actual_model,
                "content": content,
                "prompt_tokens": int(pt) if pt is not None else None,
                "completion_tokens": int(ct) if ct is not None else None,
                "usage_source": usage_source,
                "latency_ms": latency_ms,
                "fallback_used": idx > 0,
                "attempted_errors": errors,
            }
        except Exception as exc:
            errors.append({"provider": prov, "error": str(exc)[:300]})

    return {
        "ok": False,
        "provider": primary,
        "model": model,
        "content": "",
        "error": "; ".join(f"{e['provider']}: {e['error']}" for e in errors),
        "attempted_errors": errors,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Unified Jack LLM Router (local + paid models)")
    parser.add_argument("--providers", action="store_true", help="List configured providers (keys redacted)")
    parser.add_argument("--provider", default=None)
    parser.add_argument("--model", default=None)
    parser.add_argument("--fallback", default="", help="Comma-separated fallback providers")
    parser.add_argument("--prompt", default=None)
    args = parser.parse_args()

    if args.providers:
        print(json.dumps(available_providers(), indent=2))
        sys.exit(0)

    if args.prompt:
        fb = [x.strip() for x in args.fallback.split(",") if x.strip()]
        res = chat_complete(
            [{"role": "user", "content": args.prompt}],
            provider=args.provider,
            model=args.model,
            fallback_providers=fb,
        )
        print(json.dumps(res, indent=2))
        sys.exit(0 if res.get("ok") else 1)

    parser.print_help()
