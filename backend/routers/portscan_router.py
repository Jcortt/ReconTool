from fastapi import APIRouter
from pydantic import BaseModel
import nmap

router = APIRouter()


class PortScanRequest(BaseModel):
    target: str


@router.post("/")
def port_scan(request: PortScanRequest):
    target = request.target.strip()

    try:
        nm = nmap.PortScanner()
    except nmap.PortScannerError as e:
        return {
            "error": "nmap is not installed or not found in PATH. Please install nmap from https://nmap.org/download.html and ensure it is in your system PATH.",
            "detail": str(e)
        }

    try:
        nm.scan(target, arguments="-T4 --top-ports 100 -sV")
    except Exception as e:
        error_msg = str(e)
        if "nmap" in error_msg.lower() or "not found" in error_msg.lower():
            return {
                "error": "nmap is not installed or not found in PATH. Please install nmap from https://nmap.org/download.html and ensure it is in your system PATH.",
                "detail": error_msg
            }
        return {"error": f"Port scan failed: {error_msg}"}

    ports = []

    try:
        for host in nm.all_hosts():
            for proto in nm[host].all_protocols():
                port_list = nm[host][proto].keys()
                for port in sorted(port_list):
                    port_info = nm[host][proto][port]
                    state = port_info.get("state", "")
                    if state in ("open", "closed", "filtered"):
                        ports.append({
                            "port": port,
                            "state": state,
                            "service": port_info.get("name", ""),
                            "product": port_info.get("product", ""),
                            "version": port_info.get("version", ""),
                        })
    except Exception as e:
        return {"error": f"Error parsing scan results: {str(e)}"}

    return {"ports": ports}
