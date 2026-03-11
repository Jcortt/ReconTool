from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from routers import whois_router, dns_router, subdomain_router, portscan_router, ai_router

app = FastAPI(title="ReconAI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(whois_router.router, prefix="/api/whois")
app.include_router(dns_router.router, prefix="/api/dns")
app.include_router(subdomain_router.router, prefix="/api/subdomain")
app.include_router(portscan_router.router, prefix="/api/portscan")
app.include_router(ai_router.router, prefix="/api/ai")


@app.get("/")
def root():
    return {"message": "ReconAI API is running"}
