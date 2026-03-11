import asyncio
import json
import socket
from fastapi import APIRouter
from fastapi.responses import StreamingResponse

router = APIRouter()

WORDLIST = [
    "www", "mail", "ftp", "localhost", "webmail", "smtp", "pop", "ns1", "ns2",
    "blog", "webdisk", "ns", "cpanel", "whm", "autodiscover", "autoconfig", "m",
    "imap", "test", "ns3", "vpn", "mx", "mx0", "mail2", "remote", "mobilemail",
    "api", "dev", "staging", "admin", "portal", "shop", "store", "news", "web",
    "secure", "host", "static", "cdn", "media", "images", "img", "cloud",
    "dashboard", "panel", "beta", "alpha", "app", "mobile", "support", "help",
    "docs", "wiki", "git", "svn", "repo", "server", "backup", "files", "upload",
    "download"
]


async def resolve_subdomain(subdomain: str, target: str, loop: asyncio.AbstractEventLoop):
    full = f"{subdomain}.{target}"
    try:
        ip = await loop.run_in_executor(
            None,
            lambda: socket.gethostbyname(full)
        )
        return {"subdomain": full, "ip": ip, "status": "found"}
    except Exception:
        return {"subdomain": full, "status": "not_found"}


async def subdomain_generator(target: str):
    total = len(WORDLIST)
    loop = asyncio.get_event_loop()

    for i, sub in enumerate(WORDLIST):
        try:
            result = await asyncio.wait_for(
                resolve_subdomain(sub, target, loop),
                timeout=2.0
            )
        except asyncio.TimeoutError:
            result = {"subdomain": f"{sub}.{target}", "status": "not_found"}

        yield f"data: {json.dumps(result)}\n\n"

        progress = int(((i + 1) / total) * 100)
        yield f"data: {json.dumps({'progress': progress, 'total': total})}\n\n"

        await asyncio.sleep(0.05)

    yield f"data: {json.dumps({'done': True})}\n\n"


@router.get("/stream")
async def subdomain_stream(target: str):
    return StreamingResponse(
        subdomain_generator(target),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        }
    )
