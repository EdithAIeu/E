"""Safe public-web extraction primitives for the EdithAI console."""

import html
import ipaddress
import socket
import time
from html.parser import HTMLParser
from urllib.parse import urljoin, urlparse

import httpx
from fastapi import APIRouter, Depends, HTTPException, status

from app.dependencies import TenantContext, get_tenant_context
from app.schemas.web import WebExtractOut, WebExtractRequest

router = APIRouter(prefix="/web", tags=["web"])
MAX_RESPONSE_BYTES = 2 * 1024 * 1024


class _VisibleTextParser(HTMLParser):
    """Extract visible text and links without executing page content."""

    def __init__(self, base_url: str, max_links: int) -> None:
        super().__init__(convert_charrefs=True)
        self.base_url = base_url
        self.max_links = max_links
        self.title = ""
        self.parts: list[str] = []
        self.links: list[str] = []
        self._skip_depth = 0
        self._in_title = False

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        tag = tag.lower()
        if tag in {"script", "style", "noscript", "svg", "template"}:
            self._skip_depth += 1
        if tag == "title":
            self._in_title = True
        if tag == "a" and len(self.links) < self.max_links:
            href = dict(attrs).get("href")
            if href:
                absolute = urljoin(self.base_url, href)
                parsed = urlparse(absolute)
                if parsed.scheme in {"http", "https"} and not parsed.username and not parsed.password:
                    self.links.append(absolute)

    def handle_endtag(self, tag: str) -> None:
        tag = tag.lower()
        if tag == "title":
            self._in_title = False
        if tag in {"script", "style", "noscript", "svg", "template"} and self._skip_depth:
            self._skip_depth -= 1

    def handle_data(self, data: str) -> None:
        if self._skip_depth:
            return
        value = " ".join(data.split())
        if not value:
            return
        if self._in_title:
            self.title += f" {value}"
        self.parts.append(value)


def _assert_public_url(raw_url: str) -> None:
    """Reject SSRF targets before opening a socket."""
    parsed = urlparse(raw_url)
    if parsed.scheme not in {"http", "https"} or not parsed.hostname or parsed.username or parsed.password:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="URL publique HTTP(S) requise")
    host = parsed.hostname
    try:
        addresses = {info[4][0] for info in socket.getaddrinfo(host, parsed.port or (443 if parsed.scheme == "https" else 80), type=socket.SOCK_STREAM)}
    except socket.gaierror as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Hôte introuvable") from exc
    for address in addresses:
        ip = ipaddress.ip_address(address)
        if any((ip.is_private, ip.is_loopback, ip.is_link_local, ip.is_reserved, ip.is_multicast, ip.is_unspecified)):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Les adresses réseau privées sont interdites")


async def _fetch_public_page(request: WebExtractRequest) -> WebExtractOut:
    """Fetch a public page with bounded size and no automatic redirects."""
    target = str(request.url)
    _assert_public_url(target)
    started = time.perf_counter()
    chunks: list[bytes] = []
    total = 0
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(10.0), follow_redirects=False, headers={"User-Agent": "EdithAI-public-reader/0.1"}) as client:
            async with client.stream("GET", target) as response:
                if 300 <= response.status_code < 400:
                    raise HTTPException(status_code=400, detail="Les redirections sont désactivées pour protéger votre workspace")
                response.raise_for_status()
                async for chunk in response.aiter_bytes():
                    total += len(chunk)
                    if total > MAX_RESPONSE_BYTES:
                        raise HTTPException(status_code=413, detail="Réponse distante trop volumineuse")
                    chunks.append(chunk)
                content_type = response.headers.get("content-type", "application/octet-stream")
    except HTTPException:
        raise
    except (httpx.HTTPError, TimeoutError) as exc:
        raise HTTPException(status_code=502, detail="La page publique est indisponible") from exc
    if "text/html" not in content_type and "text/plain" not in content_type:
        raise HTTPException(status_code=415, detail="Seules les pages HTML ou texte sont acceptées dans cette version")
    body = b"".join(chunks).decode("utf-8", errors="replace")
    parser = _VisibleTextParser(target, request.max_links)
    parser.feed(body)
    text = "\n\n".join(parser.parts)
    markdown = f"# {html.unescape(parser.title.strip() or urlparse(target).netloc)}\n\n{text}"[:100_000]
    return WebExtractOut(url=target, title=html.unescape(parser.title.strip()), markdown=markdown, links=list(dict.fromkeys(parser.links)), content_type=content_type, elapsed_ms=int((time.perf_counter() - started) * 1000), provider="edithai-safe-fetch")


@router.post("/scrape", response_model=WebExtractOut)
async def scrape_public_page(payload: WebExtractRequest, _context: TenantContext = Depends(get_tenant_context)) -> WebExtractOut:
    """Scrape one public page without executing JavaScript or following redirects."""
    return await _fetch_public_page(payload)


@router.post("/map", response_model=WebExtractOut)
async def map_public_page(payload: WebExtractRequest, _context: TenantContext = Depends(get_tenant_context)) -> WebExtractOut:
    """Return the links discovered in one public page."""
    result = await _fetch_public_page(payload)
    return result.model_copy(update={"markdown": "\n".join(f"- {link}" for link in result.links)})
