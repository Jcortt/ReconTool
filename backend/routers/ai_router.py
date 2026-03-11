import os
import json
import anthropic
from fastapi import APIRouter
from pydantic import BaseModel
from typing import Any

router = APIRouter()


class AIAnalyzeRequest(BaseModel):
    module: str
    target: str
    results: Any


@router.post("/analyze")
def analyze(request: AIAnalyzeRequest):
    api_key = os.environ.get("ANTHROPIC_API_KEY", "").strip()
    if not api_key:
        return {
            "error": "ANTHROPIC_API_KEY is not set. Please add your API key to the .env file in the backend directory."
        }

    try:
        client = anthropic.Anthropic(api_key=api_key)

        results_json = json.dumps(request.results, indent=2)

        prompt = f"""You are an expert cybersecurity analyst assistant. You have been given reconnaissance results for the target "{request.target}" from the "{request.module}" module.

Here are the results:
{results_json}

Please analyze these results and respond ONLY with a valid JSON object (no markdown, no code fences, no extra text) matching this exact schema:

{{
  "interpretation": "A clear plain-English summary of what these results mean from a security perspective. 2-4 sentences.",
  "risk_tags": [
    {{
      "finding": "Short name of the finding",
      "severity": "Info",
      "description": "Brief explanation of this specific finding"
    }}
  ],
  "next_steps": [
    "Actionable step 1",
    "Actionable step 2"
  ]
}}

Severity must be exactly one of: "Info", "Low", "Medium", "High".
Provide 2-6 risk tags and 3-6 next steps.
Do not include any text outside the JSON object."""

        message = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=1500,
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        )

        raw_response = message.content[0].text.strip()

        # Strip markdown code fences if Claude included them anyway
        if raw_response.startswith("```"):
            lines = raw_response.split("\n")
            # Remove first line (```json or ```) and last line (```)
            inner_lines = lines[1:]
            if inner_lines and inner_lines[-1].strip() == "```":
                inner_lines = inner_lines[:-1]
            raw_response = "\n".join(inner_lines).strip()

        parsed = json.loads(raw_response)

        return {
            "interpretation": parsed.get("interpretation", ""),
            "risk_tags": parsed.get("risk_tags", []),
            "next_steps": parsed.get("next_steps", []),
        }

    except json.JSONDecodeError as e:
        return {
            "error": f"Failed to parse Claude's response as JSON: {str(e)}",
            "raw": raw_response if "raw_response" in dir() else ""
        }
    except anthropic.AuthenticationError:
        return {"error": "Invalid Anthropic API key. Please check your ANTHROPIC_API_KEY in the .env file."}
    except anthropic.RateLimitError:
        return {"error": "Anthropic API rate limit exceeded. Please wait a moment and try again."}
    except Exception as e:
        return {"error": f"AI analysis failed: {str(e)}"}
