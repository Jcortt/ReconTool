# ReconAI

A local web-based security reconnaissance tool powered by Claude AI. ReconAI provides WHOIS lookups, DNS enumeration, subdomain discovery, and port scanning — all with AI-powered analysis to interpret findings and suggest next steps.

---

## Overview

ReconAI combines traditional recon tools (whois, dnspython, nmap) with the Anthropic Claude API to provide security analysts with both raw data and intelligent interpretation. Every scan result is automatically analyzed by Claude, which provides:

- Plain-English findings interpretation
- Risk/severity tagging (Info, Low, Medium, High)
- Actionable next steps

**This tool is for authorized security testing and educational use only.**

---

## Prerequisites

- **Python 3.8+** — for the FastAPI backend
- **Node.js 16+** — for the React frontend
- **nmap** — required for port scanning module only
- An **Anthropic API key** — for AI analysis (get one at https://console.anthropic.com)

---

## Installing nmap

nmap is only required for the Port Scan module. The other three modules (WHOIS, DNS, Subdomain) work without it.

**macOS:**
```bash
brew install nmap
```

**Windows:**
1. Download the installer from https://nmap.org/download.html
2. Run the installer (Npcap will be installed automatically)
3. Add nmap to your System PATH:
   - Open System Properties > Environment Variables
   - Edit the `Path` variable under System Variables
   - Add `C:\Program Files (x86)\Nmap` (or wherever nmap was installed)
4. Restart your terminal and verify with `nmap --version`

**Linux (Debian/Ubuntu):**
```bash
sudo apt-get install nmap
```

**Linux (RHEL/CentOS/Fedora):**
```bash
sudo yum install nmap
# or
sudo dnf install nmap
```

---

## Setup

### 1. Clone or download the project

```
C:\Users\you\reconai\
```

### 2. Set up the Python backend

```bash
cd C:\Users\you\reconai\backend

# Create a virtual environment
python -m venv venv

# Activate it (Windows)
venv\Scripts\activate

# Activate it (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Configure your API key

```bash
# From the backend directory, copy the example env file
copy ..\\.env.example .env       # Windows
cp ../.env.example .env           # Mac/Linux

# Edit .env and add your Anthropic API key
ANTHROPIC_API_KEY=sk-ant-...
```

### 4. Install frontend dependencies

```bash
cd C:\Users\you\reconai\frontend
npm install
```

---

## Running the App

You need two terminals — one for the backend, one for the frontend.

### Terminal 1 — Start the backend

```bash
cd C:\Users\you\reconai\backend

# Activate venv if not already active
venv\Scripts\activate        # Windows
source venv/bin/activate      # Mac/Linux

uvicorn main:app --reload
```

The backend will start at http://localhost:8000

### Terminal 2 — Start the frontend

```bash
cd C:\Users\you\reconai\frontend
npm run dev
```

The frontend will start at http://localhost:5173

### Open the app

Navigate to **http://localhost:5173** in your browser.

---

## Module Descriptions

### WHOIS Lookup
Queries WHOIS databases for domain registration information: registrar, creation/expiration dates, name servers, registrant organization, and domain status codes.

### DNS Enumeration
Queries all major DNS record types for a domain: A (IPv4), AAAA (IPv6), MX (mail servers), TXT (SPF/DKIM/verification), NS (name servers), and CNAME records.

### Subdomain Discovery
Uses a curated wordlist of 60 common subdomains with live DNS resolution to discover active subdomains. Results stream in real-time via Server-Sent Events (SSE).

### Port Scan
Uses nmap to scan the top 100 ports with service version detection. Identifies open, closed, and filtered ports along with running services and version information. **Requires nmap to be installed.**

---

## AI Analysis

Each module automatically sends its results to Claude (claude-sonnet-4-6) for analysis. Claude provides:

1. **Findings Interpretation** — plain English summary of what the results mean
2. **Risk & Severity Tags** — individual findings tagged as Info, Low, Medium, or High
3. **Suggested Next Steps** — actionable recommendations for follow-up

To use AI analysis, ensure your `ANTHROPIC_API_KEY` is set in `backend/.env`.

---

## Legal Notice

**AUTHORIZED USE ONLY.** This tool is intended for:
- Systems you own
- Systems you have explicit written authorization to test
- Educational and research purposes in controlled environments

Unauthorized scanning is illegal under:
- The Computer Fraud and Abuse Act (CFAA) — United States
- The Computer Misuse Act — United Kingdom
- Similar computer crime legislation in other jurisdictions

The disclaimer modal must be accepted for each target before scanning begins. If you enter a new target, the disclaimer resets.

The authors accept no liability for misuse of this tool.
