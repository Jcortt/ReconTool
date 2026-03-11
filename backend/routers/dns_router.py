from fastapi import APIRouter
from pydantic import BaseModel
import dns.resolver

router = APIRouter()


class DnsRequest(BaseModel):
    target: str


@router.post("/")
def dns_lookup(request: DnsRequest):
    target = request.target.strip()
    record_types = ["A", "AAAA", "MX", "TXT", "NS", "CNAME"]
    records = {}

    for rtype in record_types:
        try:
            answers = dns.resolver.resolve(target, rtype)
            results = []

            if rtype == "MX":
                for rdata in answers:
                    results.append({
                        "preference": rdata.preference,
                        "exchange": str(rdata.exchange).rstrip(".")
                    })
            elif rtype == "TXT":
                for rdata in answers:
                    results.append(" ".join(
                        part.decode("utf-8", errors="replace") if isinstance(part, bytes) else part
                        for part in rdata.strings
                    ))
            else:
                for rdata in answers:
                    results.append(str(rdata).rstrip("."))

            records[rtype] = results

        except dns.resolver.NXDOMAIN:
            records[rtype] = []
        except dns.resolver.NoAnswer:
            records[rtype] = []
        except dns.resolver.NoNameservers:
            records[rtype] = []
        except Exception as e:
            records[rtype] = []

    return {"records": records}
