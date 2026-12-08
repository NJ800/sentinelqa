import os
import json
import asyncio
import httpx
from dotenv import load_dotenv
from database import get_pool

load_dotenv(override=True)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
GEMINI_URL = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent"


async def _gemini(system: str, user: str, json_mode: bool = False, temperature: float = 0.7) -> str:
    """Call Gemini and return the text of the first candidate."""
    generation_config = {"temperature": temperature}
    if json_mode:
        generation_config["responseMimeType"] = "application/json"
    payload = {
        "systemInstruction": {"parts": [{"text": system}]},
        "contents": [{"role": "user", "parts": [{"text": user}]}],
        "generationConfig": generation_config,
    }
    # Gemini returns 429/503 when overloaded; these are usually gone within seconds.
    async with httpx.AsyncClient(timeout=120) as client:
        for attempt in range(4):
            res = await client.post(
                GEMINI_URL,
                headers={"x-goog-api-key": GEMINI_API_KEY, "Content-Type": "application/json"},
                json=payload,
            )
            if res.status_code not in (429, 500, 503) or attempt == 3:
                break
            await asyncio.sleep(2 * (attempt + 1))
    if res.status_code != 200:
        try:
            msg = res.json().get("error", {}).get("message", res.text)
        except ValueError:
            msg = res.text
        raise RuntimeError(f"Gemini HTTP {res.status_code}: {msg}")
    data = res.json()
    try:
        parts = data["candidates"][0]["content"]["parts"]
    except (KeyError, IndexError):
        raise RuntimeError(f"Gemini returned no content: {json.dumps(data)[:300]}") from None
    return "".join(p.get("text", "") for p in parts)


async def generate_chat_response(message: str, context: dict) -> str:
    """
    Acts as a QA Copilot, answering queries based on the generated AI context.
    """
    if not GEMINI_API_KEY:
        return "AI Copilot is not configured: set GEMINI_API_KEY in backend/.env."

    system_prompt = f"You are a Senior QA Copilot. The user is asking questions about the following recent test execution context:\n{json.dumps(context, indent=2)}\n\nAnswer concisely and professionally in plain text."

    try:
        return await _gemini(system_prompt, message)
    except Exception as e:
        print(f"Chat Error: {str(e)}")
        return f"Error communicating with AI: {str(e)}"


async def generate_qa_analysis(input_type: str, content: str, historical_data: str = None) -> dict:
    """
    Uses Gemini to analyze the PR/User Story and generate a structured JSON test matrix.
    Incorporates Self-Learning by automatically fetching past test runs to see if modules had high risk historically.
    """
    past_runs = await get_pool().fetch(
        'SELECT risk_score, impacted_modules FROM test_runs ORDER BY "timestamp" DESC LIMIT 20'
    )

    # Simple heuristic self-learning:
    # Scan recent runs for high-risk flags and feed them as dynamic context.
    self_learning_context = ""
    if past_runs:
        historical_high_risks = [r['impacted_modules'] or [] for r in past_runs if (r['risk_score'] or 0) > 70]
        # Skip placeholder modules saved when the AI call failed
        flattened_modules = [item for sublist in historical_high_risks for item in sublist if item != "Mock Fallback Core"]
        if flattened_modules:
            self_learning_context = f"Self-Learning System notes that these modules recently had High Risk (frequent defects): {list(set(flattened_modules))}. If you identify these modules in the current changes, drastically increase the resulting risk_score."

    if not GEMINI_API_KEY:
        print("MOCKING AI RESPONSE: GEMINI_API_KEY NOT SET")
        mock = get_mock_response()
        mock['ai_explanation'] = mock['explanation'] = "AI is not configured (GEMINI_API_KEY missing in backend/.env). Showing placeholder results."
        return mock

    context = ""
    if input_type == 'pr':
        context = f"Analyze this code diff:\n{content}"
    elif input_type == 'story':
        context = f"Analyze this user story:\n{content}"
    else:
        context = f"Analyze this specific scenario:\n{content}"

    if historical_data:
        context += f"\n\nHISTORICAL DATA:\n{historical_data}"

    if self_learning_context:
        context += f"\n\nSELF-LEARNING CONTEXT:\n{self_learning_context}"

    prompt = f"""
    You are a senior QA engineer.

    Your task is to analyze the EXACT input provided and generate context-aware test cases.

    ---
    CRITICAL RULE:
    You MUST base your output STRICTLY on the given input.
    If the input is about:
    - Code changes -> analyze code
    - UI -> test UI
    - API -> test API
    - Auth -> test auth
    DO NOT assume login/auth unless explicitly mentioned.
    ---
    INPUT:
    {context}
    ---
    REQUIREMENTS:
    1. Generate AT LEAST 10 UNIQUE test cases in total
    2. Test cases MUST be directly related to the input
    3. DO NOT generate generic login examples unless input is about login
    4. Cover:
       - Functional
       - Edge cases
       - Negative cases
       - Security (only if relevant)

    ---
    STRICTLY AVOID:
    - Generic templates
    - Repeating same login scenarios
    - Ignoring input context

    ---
    EXTRA INTELLIGENCE:
    - Extract keywords from input
    - Identify impacted modules
    - Adapt test cases accordingly

    ---
    OUTPUT FORMAT (STRICT JSON, risk_score is an integer 0-100, priority is High/Medium/Low):
    {{
      "test_cases": [
         {{"test_id": "TC-01", "category": "Functional", "priority": "High", "description": "...", "steps": ["..."], "expected_result": "..."}}
      ],
      "edge_cases": [
         {{"test_id": "TC-02", "category": "Edge", "priority": "Medium", "description": "...", "steps": ["..."], "expected_result": "..."}}
      ],
      "negative_cases": [
         {{"test_id": "TC-03", "category": "Negative", "priority": "Low", "description": "...", "steps": ["..."], "expected_result": "..."}}
      ],
      "risk_score": 50,
      "priority": "Medium",
      "impacted_modules": ["ModuleA"],
      "recommendations": ["Do X"],
      "bug_predictions": ["Anticipated bug X"],
      "explanation": "..."
    }}
    """
    try:
        result_content = await _gemini(
            "You are an intelligent QA parsing system that only responds in JSON format. Do not repeat standard template answers. Each response must be uniquely tailored and context-driven to the user input.",
            prompt,
            json_mode=True,
            temperature=0.85,
        )
        return json.loads(result_content)

    except Exception as e:
        print(f"Gemini Error: {str(e)}")
        mock = get_mock_response()
        # The UI shows `explanation` first, so set both or the real error stays hidden.
        mock['ai_explanation'] = mock['explanation'] = f"AI service error, showing placeholder results: {str(e)}"
        return mock


def get_mock_response():
    return {
        "risk_score": 75,
        "priority": "High",
        "impacted_modules": ["Mock Fallback Core"],
        "recommendations": ["Check API keys and Network."],
        "ai_explanation": "MOCK FALLBACK TRIGGERED. System offline or hit rate limits.",
        "explanation": "MOCK FALLBACK TRIGGERED. System offline or hit rate limits.",
        "bug_predictions": ["[MOCK] Real prediction unavailable", "[MOCK] System connection failed"],
        "test_cases": [
            {
                "test_id": "MOCK-TC-01",
                "category": "Functional",
                "priority": "High",
                "description": "[FALLBACK MOCK TEST] Verify fallback mechanism works.",
                "steps": ["Trigger API error", "Wait for mock"],
                "expected_result": "Produces a mock test case array."
            }
        ],
        "edge_cases": [
            {
                "test_id": "MOCK-TC-02",
                "category": "Edge",
                "priority": "Low",
                "description": "[FALLBACK MOCK TEST] Empty edge condition.",
                "steps": ["Step 1", "Step 2"],
                "expected_result": "Mocks handle edge limits."
            }
        ],
        "negative_cases": [
            {
                "test_id": "MOCK-TC-03",
                "category": "Negative",
                "priority": "Medium",
                "description": "[FALLBACK MOCK TEST] Error conditions simulated.",
                "steps": ["Do bad logic"],
                "expected_result": "Caught appropriately."
            }
        ]
    }
