from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Any
from models import QARequest, QAResponse, TestRun, PRFetchRequest, PRFetchResponse, ChatRequest, ChatResponse, SimulateRequest, SimulateResponse
import httpx
import random
import json
import uuid
from auth import get_current_user
from database import get_pool
from services.ai_agent import generate_qa_analysis, generate_chat_response
from api.risk import load_model
import pandas as pd
import numpy as np

router = APIRouter()


def _as_str_list(value):
    if value is None:
        return []
    if isinstance(value, str):
        return [value]
    return [v if isinstance(v, str) else json.dumps(v) for v in value]


def _normalize_case(tc, default_category, idx):
    if not isinstance(tc, dict):
        tc = {"description": str(tc)}
    steps = tc.get("steps") or []
    if isinstance(steps, str):
        steps = [steps]
    return {
        "test_id": str(tc.get("test_id") or f"TC-{idx:02d}"),
        "category": str(tc.get("category") or default_category),
        "priority": str(tc.get("priority") or "Medium"),
        "description": str(tc.get("description") or ""),
        "steps": [str(s) for s in steps],
        "expected_result": str(tc.get("expected_result") or ""),
    }


def normalize_analysis(raw: dict) -> dict:
    """Coerce the LLM's JSON into the shape QAResponse expects."""
    try:
        score = int(float(raw.get("risk_score", 50)))
    except (TypeError, ValueError):
        score = 50
    idx = 0
    def cases(key, category):
        nonlocal idx
        out = []
        for tc in raw.get(key) or []:
            idx += 1
            out.append(_normalize_case(tc, category, idx))
        return out
    explanation = raw.get("explanation") or raw.get("ai_explanation") or ""
    return {
        "risk_score": max(0, min(100, score)),
        "priority": str(raw.get("priority") or "Medium"),
        "impacted_modules": _as_str_list(raw.get("impacted_modules")),
        "recommendations": _as_str_list(raw.get("recommendations")),
        "bug_predictions": _as_str_list(raw.get("bug_predictions")),
        "ai_explanation": str(raw.get("ai_explanation") or explanation),
        "explanation": str(explanation),
        "test_cases": cases("test_cases", "Functional"),
        "edge_cases": cases("edge_cases", "Edge"),
        "negative_cases": cases("negative_cases", "Negative"),
    }


@router.post("/analyze", response_model=QAResponse)
async def run_qa_analysis(request: QARequest, current_user: Any = Depends(get_current_user)):
    # 1. Orchestrate OpenAI Agent Analysis
    analysis_result = await generate_qa_analysis(
        input_type=request.input_type,
        content=request.content,
        historical_data=request.historical_data
    )
    
    # 2. Heuristic ML Risk Bump
    ai_score = analysis_result.get("risk_score", 50)
    heuristic_bonus = 0
    try:
        model = load_model()
        if model:
            # Approximate metrics from content snippet
            lines_changed = request.content.count('\n')
            input_data = pd.DataFrame([{
                'files_changed': min(10, lines_changed // 50),
                'lines_changed': lines_changed,
                'complexity': 0.5,
                'past_bugs': 1 if "bug" in request.content.lower() else 0
            }])
            probability = float(np.clip(float(model.predict(input_data)[0]), 0.0, 1.0))
            ml_score = int(probability * 100)
            # Add up to 20% of ML score as a bonus heuristic
            heuristic_bonus = ml_score // 5
    except Exception as e:
        print(f"ML Heuristic Error: {e}")

    analysis_result["risk_score"] = min(100, ai_score + heuristic_bonus)

    # 3. Package The Results (normalize LLM output so a slightly off JSON doesn't 500)
    response = QAResponse(**normalize_analysis(analysis_result))
    
    # Flatten tests for backward compatible UI or raw DB
    all_tests = response.test_cases + response.edge_cases + response.negative_cases
    
    # 4. Save to History
    test_run_data = TestRun(
        user_id=current_user["id"],
        user_story=request.content if request.input_type == 'story' else "",
        code_changes=request.content if request.input_type == 'pr' else "",
        risk_score=response.risk_score,
        priority=response.priority,
        test_cases=[tc.model_dump() for tc in response.test_cases],
        edge_cases=[tc.model_dump() for tc in response.edge_cases],
        negative_cases=[tc.model_dump() for tc in response.negative_cases],
        recommendations=response.recommendations,
        impacted_modules=response.impacted_modules,
        ai_explanation=response.explanation or response.ai_explanation,
        bug_predictions=response.bug_predictions
    )
    
    r = test_run_data
    await get_pool().execute(
        """
        INSERT INTO test_runs (user_id, user_story, code_changes, risk_score, priority,
            test_cases, edge_cases, negative_cases, recommendations, impacted_modules,
            bug_predictions, ai_explanation)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        """,
        uuid.UUID(r.user_id), r.user_story, r.code_changes, r.risk_score, r.priority,
        r.test_cases, r.edge_cases, r.negative_cases, r.recommendations, r.impacted_modules,
        r.bug_predictions, r.ai_explanation,
    )

    return response


def _run_to_json(row) -> dict:
    run = dict(row)
    run["id"] = str(run["id"])
    run["user_id"] = str(run["user_id"])
    return run


@router.get("/history")
async def get_runs_history(current_user: Any = Depends(get_current_user)):
    rows = await get_pool().fetch(
        """
        SELECT * FROM test_runs
        WHERE user_id = $1
        ORDER BY "timestamp" DESC
        LIMIT 100
        """,
        uuid.UUID(current_user["id"]),
    )
    return [_run_to_json(r) for r in rows]

@router.post("/fetch-pr", response_model=PRFetchResponse)
async def fetch_pr_details(request: PRFetchRequest):
    url = request.url.strip()
    if not url.startswith("https://github.com/"):
        raise HTTPException(status_code=400, detail="Invalid GitHub URL")
        
    # Strip trailing slashes and extract parts
    clean_url = url.split("?")[0].rstrip("/")
    parts = clean_url.split("/")
    
    if len(parts) < 4 or parts[-2] != "pull":
        raise HTTPException(status_code=400, detail="Invalid GitHub PR URL format")
        
    owner = parts[-4]
    repo = parts[-3]
    pull_number = parts[-1]
    
    title = f"GitHub PR Context ({owner}/{repo}#{pull_number})"
    diff = ""
    
    async with httpx.AsyncClient() as client:
        # Fetch PR Description from GitHub API
        try:
            api_url = f"https://api.github.com/repos/{owner}/{repo}/pulls/{pull_number}"
            api_res = await client.get(api_url, headers={"Accept": "application/vnd.github.v3+json"})
            if api_res.status_code == 200:
                data = api_res.json()
                pr_title = data.get("title", "")
                pr_body = data.get("body", "")
                
                title_parts = []
                if pr_title:
                    title_parts.append(f"Title: {pr_title}")
                if pr_body:
                    title_parts.append(f"Description:\n{pr_body}")
                    
                if title_parts:
                    title = "\n\n".join(title_parts)
        except Exception as e:
            print(f"Failed to fetch PR metadata: {e}")
            pass # Fallback to generic title
            
        # Fetch Raw Diff
        try:
            diff_url = f"https://patch-diff.githubusercontent.com/raw/{owner}/{repo}/pull/{pull_number}.diff"
            diff_res = await client.get(diff_url, follow_redirects=True)
            if diff_res.status_code == 200:
                diff = diff_res.text
            else:
                # Direct url.diff fallback
                diff_res_fallback = await client.get(f"{clean_url}.diff", follow_redirects=True)
                if diff_res_fallback.status_code == 200:
                    diff = diff_res_fallback.text
                else:
                    raise HTTPException(status_code=400, detail="Could not fetch PR diff")
        except Exception as e:
            if isinstance(e, HTTPException):
                raise e
            raise HTTPException(status_code=500, detail=f"Error fetching diff: {str(e)}")
            
    return PRFetchResponse(title=title, diff=diff)

@router.post("/chat", response_model=ChatResponse)
async def chat_copilot(request: ChatRequest, current_user: Any = Depends(get_current_user)):
    reply = await generate_chat_response(request.message, request.context)
    return ChatResponse(reply=reply)

@router.post("/simulate", response_model=SimulateResponse)
async def simulate_execution(request: SimulateRequest, current_user: Any = Depends(get_current_user)):
    # Higher risk score -> slightly higher chance of random failure
    base_fail_chance = max(0.05, request.risk_score / 200.0)
    passed = 0
    failed = 0
    failed_tests = []
    
    for tc in request.test_cases:
        chance = base_fail_chance
        if tc.category == "Negative": chance += 0.1
        if hasattr(tc, 'priority') and tc.priority == "High": chance += 0.1
        
        if random.random() < chance:
            failed += 1
            failed_tests.append(f"{tc.test_id} - {tc.description}")
        else:
            passed += 1
            
    total = passed + failed
    success_rate = (passed / total * 100) if total > 0 else 0
    
    return SimulateResponse(
        success_rate=round(success_rate, 2),
        passed=passed,
        failed=failed,
        failed_tests=failed_tests
    )

@router.get("/download-report")
async def download_report(run_id: str, current_user: Any = Depends(get_current_user)):
    try:
        run_uuid = uuid.UUID(run_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid run id.")
    row = await get_pool().fetchrow(
        "SELECT * FROM test_runs WHERE id = $1 AND user_id = $2",
        run_uuid, uuid.UUID(current_user["id"]),
    )
    if not row:
        raise HTTPException(status_code=404, detail="Run not found.")

    return _run_to_json(row)
