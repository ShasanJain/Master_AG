"""SSRF-safe URL validation and HTTP fetcher for AEO-Pulse."""

from __future__ import annotations

import ipaddress
import socket
from typing import Tuple
from urllib.parse import urlparse, urljoin

import requests

USER_AGENT = "AEO-Pulse/1.0 (+https://github.com/ShasanJain/Master_AG)"
ALLOWED_SCHEMES = {"http", "https"}
MAX_HTML_BYTES = 3 * 1024 * 1024


class UnsafeUrlError(Exception):
    """Raised when a URL fails public-network SSRF checks."""


def _is_public_ip(ip_str: str) -> bool:
    ip = ipaddress.ip_address(ip_str)
    return not (
        ip.is_private
        or ip.is_loopback
        or ip.is_link_local
        or ip.is_multicast
        or ip.is_reserved
        or ip.is_unspecified
    )


def validate_public_url(raw_url: str, resolve_dns: bool = True) -> str:
    """Validate scheme, host, and public IP resolution; return normalized URL."""
    url = (raw_url or "").strip()
    if not url:
        raise UnsafeUrlError("URL is required")
    if "://" not in url and not url.lower().startswith(("javascript:", "data:", "file:")):
        url = f"https://{url}"

    parsed = urlparse(url)
    if parsed.scheme.lower() not in ALLOWED_SCHEMES:
        raise UnsafeUrlError(f"Unsupported URL scheme: {parsed.scheme}")
    if not parsed.hostname:
        raise UnsafeUrlError("URL must contain a valid hostname")
    if parsed.username or parsed.password:
        raise UnsafeUrlError("Credentials in URL are not allowed")

    host = parsed.hostname.lower().strip(".")
    if host in {"localhost", "localhost.localdomain"} or host.endswith(".local"):
        raise UnsafeUrlError(f"Blocked local hostname: {host}")

    parsed_ip = None
    try:
        parsed_ip = ipaddress.ip_address(host)
    except ValueError:
        parsed_ip = None

    if parsed_ip is not None:
        if not _is_public_ip(host):
            raise UnsafeUrlError(f"Blocked non-public IP address: {host}")
    elif resolve_dns:
        try:
            infos = socket.getaddrinfo(host, None)
        except socket.gaierror as exc:
            raise UnsafeUrlError(f"DNS lookup failed for {host}: {exc}") from exc
        ips = {info[4][0].split("%")[0] for info in infos if info[4]}
        if not ips:
            raise UnsafeUrlError(f"No IP addresses resolved for {host}")
        for addr in ips:
            if not _is_public_ip(addr):
                raise UnsafeUrlError(f"Hostname {host} resolves to non-public IP {addr}")

    return parsed.geturl()


def safe_get(
    url: str,
    timeout: int = 12,
    max_redirects: int = 5,
    resolve_dns: bool = True,
) -> Tuple[requests.Response, list[str]]:
    """Fetch a public URL step-by-step so every redirect target passes SSRF validation."""
    current = validate_public_url(url, resolve_dns=resolve_dns)
    chain = [current]
    session = requests.Session()
    headers = {"User-Agent": USER_AGENT, "Accept": "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8"}

    for _ in range(max_redirects + 1):
        resp = session.get(current, headers=headers, timeout=timeout, allow_redirects=False, stream=True)
        if 300 <= resp.status_code < 400 and "Location" in resp.headers:
            nxt = urljoin(current, resp.headers["Location"])
            resp.close()
            current = validate_public_url(nxt, resolve_dns=resolve_dns)
            chain.append(current)
            continue

        content_chunks = []
        total = 0
        for chunk in resp.iter_content(chunk_size=16384):
            total += len(chunk)
            if total > MAX_HTML_BYTES:
                break
            content_chunks.append(chunk)
        resp._content = b"".join(content_chunks)
        resp.close()
        return resp, chain

    raise UnsafeUrlError(f"Exceeded max redirects ({max_redirects})")
