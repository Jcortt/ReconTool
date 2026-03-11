from fastapi import APIRouter
from pydantic import BaseModel
import whois
from datetime import datetime

router = APIRouter()


class WhoisRequest(BaseModel):
    target: str


def format_date(d):
    if d is None:
        return None
    if isinstance(d, list):
        d = d[0]
    if isinstance(d, datetime):
        return d.isoformat()
    return str(d)


@router.post("/")
def whois_lookup(request: WhoisRequest):
    try:
        target = request.target.strip()
        w = whois.whois(target)

        registrar = w.registrar if w.registrar else None
        if isinstance(registrar, list):
            registrar = registrar[0]

        creation_date = format_date(w.creation_date)
        expiration_date = format_date(w.expiration_date)

        name_servers = w.name_servers
        if name_servers is None:
            name_servers = []
        if isinstance(name_servers, str):
            name_servers = [name_servers]
        name_servers = [ns.lower() if isinstance(ns, str) else str(ns) for ns in name_servers]
        name_servers = list(set(name_servers))

        registrant = w.org if hasattr(w, "org") and w.org else None
        if registrant is None:
            registrant = w.registrant_name if hasattr(w, "registrant_name") else None
        if isinstance(registrant, list):
            registrant = registrant[0]

        status = w.status
        if status is None:
            status = []
        if isinstance(status, str):
            status = [status]

        raw_text = None
        if hasattr(w, "text") and w.text:
            raw_text = w.text[:500]

        return {
            "registrar": registrar,
            "creation_date": creation_date,
            "expiration_date": expiration_date,
            "name_servers": name_servers,
            "registrant": registrant,
            "status": status,
            "raw": raw_text,
        }
    except Exception as e:
        return {"error": str(e)}
