import json
import os
import shutil
import subprocess
import time
import urllib.request
from typing import Any, Dict, List

import psutil

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


def _read_gpu_metrics() -> Dict[str, Any]:
    """Read real GPU telemetry via nvidia-smi if present; return unavailable honestly if absent."""
    nvidia_smi = shutil.which("nvidia-smi")
    if not nvidia_smi:
        return {
            "available": False,
            "availability": "unavailable",
            "reason": "nvidia-smi not found on PATH",
            "devices": [],
        }

    try:
        proc = subprocess.run(
            [
                nvidia_smi,
                "--query-gpu=name,utilization.gpu,memory.used,memory.total,temperature.gpu",
                "--format=csv,noheader,nounits",
            ],
            capture_output=True,
            text=True,
            timeout=3,
            check=False,
        )
        if proc.returncode != 0 or not proc.stdout.strip():
            return {
                "available": False,
                "availability": "unavailable",
                "reason": proc.stderr.strip() or f"nvidia-smi exited with {proc.returncode}",
                "devices": [],
            }

        devices: List[Dict[str, Any]] = []
        for line in proc.stdout.strip().splitlines():
            parts = [p.strip() for p in line.split(",")]
            if len(parts) < 5:
                continue
            def _to_float(val: str):
                try:
                    return float(val)
                except ValueError:
                    return None

            devices.append({
                "name": parts[0],
                "utilization_percent": _to_float(parts[1]),
                "memory_used_mb": _to_float(parts[2]),
                "memory_total_mb": _to_float(parts[3]),
                "temperature_c": _to_float(parts[4]),
            })

        if not devices:
            return {
                "available": False,
                "availability": "unavailable",
                "reason": "No GPU rows parsed from nvidia-smi",
                "devices": [],
            }
        return {"available": True, "availability": "available", "devices": devices}
    except Exception as exc:
        return {
            "available": False,
            "availability": "unavailable",
            "reason": str(exc),
            "devices": [],
        }


def _check_ollama() -> Dict[str, Any]:
    url = (
        os.environ.get("OLLAMA_URL")
        or os.environ.get("OLLAMA_BASE_URL")
        or "http://127.0.0.1:11434"
    ).rstrip("/")
    try:
        req = urllib.request.Request(f"{url}/api/tags", method="GET")
        # Bypass HTTP_PROXY when checking loopback/local Ollama endpoints
        is_local = "127.0.0.1" in url or "localhost" in url
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({})) if is_local else urllib.request.build_opener()
        with opener.open(req, timeout=2) as resp:
            body = json.loads(resp.read().decode("utf-8"))
            models = [m.get("name") for m in body.get("models", []) if m.get("name")]
            return {
                "online": True,
                "url": url,
                "models": models,
                "model_count": len(models),
            }
    except Exception as exc:
        return {
            "online": False,
            "url": url,
            "models": [],
            "model_count": 0,
            "error": str(exc),
        }


def _list_jack_processes() -> List[Dict[str, Any]]:
    target_bins = ("node", "python", "ollama", "ffmpeg", "chromium", "chrome")
    relevant: List[Dict[str, Any]] = []
    for proc in psutil.process_iter(["pid", "name", "cmdline", "memory_info", "create_time"]):
        try:
            info = proc.info
            name = (info.get("name") or "").lower()
            if not any(name == b or name.startswith(f"{b}.") for b in target_bins):
                continue

            cmd_list = info.get("cmdline") or []
            cmd_str = " ".join(cmd_list)
            cmd_lower = cmd_str.lower()

            is_jack = (
                "ollama" in name
                or "ffmpeg" in name
                or "master_ag" in cmd_lower
                or "next" in cmd_lower
                or "execution" in cmd_lower
                or "dashboard" in cmd_lower
            )
            if not is_jack:
                continue

            mem_info = info.get("memory_info")
            rss_mb = round((mem_info.rss / (1024 * 1024)), 1) if mem_info else None
            relevant.append({
                "pid": info.get("pid"),
                "name": info.get("name"),
                "memory_mb": rss_mb,
                "started_at": info.get("create_time"),
                "command_preview": cmd_str[:160] if cmd_str else info.get("name"),
            })
        except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
            continue

    relevant.sort(key=lambda x: x.get("memory_mb") or 0, reverse=True)
    return relevant[:20]


def collect_system_metrics() -> Dict[str, Any]:
    cpu_percent = psutil.cpu_percent(interval=0.25)
    vm = psutil.virtual_memory()
    disk = psutil.disk_usage(BASE_DIR)
    boot_ts = psutil.boot_time()
    uptime_seconds = max(0, int(time.time() - boot_ts))

    load_avg = None
    if hasattr(os, "getloadavg"):
        try:
            load_avg = [round(x, 2) for x in os.getloadavg()]
        except OSError:
            load_avg = None

    return {
        "captured_at": time.time(),
        "cpu": {
            "percent": round(cpu_percent, 1),
            "logical_cores": psutil.cpu_count(logical=True),
            "physical_cores": psutil.cpu_count(logical=False),
            "load_avg": load_avg,
        },
        "memory": {
            "total_bytes": vm.total,
            "used_bytes": vm.used,
            "available_bytes": vm.available,
            "percent": round(vm.percent, 1),
        },
        "disk": {
            "mount": os.path.basename(BASE_DIR) or ".",
            "total_bytes": disk.total,
            "used_bytes": disk.used,
            "free_bytes": disk.free,
            "percent": round(disk.percent, 1),
        },
        "uptime_seconds": uptime_seconds,
        "gpu": _read_gpu_metrics(),
        "services": {
            "ollama": _check_ollama(),
        },
        "processes": _list_jack_processes(),
    }


if __name__ == "__main__":
    print(json.dumps(collect_system_metrics()))
