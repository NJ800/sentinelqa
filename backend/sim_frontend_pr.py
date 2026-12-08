import os
import asyncio
import httpx

async def test_analyze_pr():
    client = httpx.AsyncClient(base_url="http://localhost:8080")
    
    try:
        # 1. Login to get token
        login_data = {"username": "test@test.com", "password": "password123"}
        resp = await client.post("/api/auth/login", data=login_data)
        token = resp.json().get("access_token")
        headers = {"Authorization": f"Bearer {token}"}
        
        # 2. Fetch the PR Diff exactly as the backend would
        print("Fetching PR Diff...")
        pr_req = {"url": "https://github.com/heygen-com/hyperframes/pull/327"}
        pr_resp = await client.post("/api/qa/fetch-pr", json=pr_req)
        
        if pr_resp.status_code != 200:
            print("Failed to fetch PR", pr_resp.text)
            return
            
        pr_data = pr_resp.json()
        title = pr_data.get("title")
        diff = pr_data.get("diff")
        print(f"Fetched PR Diff: Length {len(diff)}")
        
        # 3. Request Analysis
        analyze_req = {
            "input_type": "pr",
            "content": f"USER STORY:\n{title}\n\nCODE CHANGES:\n{diff}",
            "historical_data": ""
        }
        
        print("Starting QA analysis...")
        res = await client.post("/api/qa/analyze", json=analyze_req, headers=headers, timeout=120.0)
        print("STATUS:", res.status_code)
        
        if res.status_code == 200:
            data = res.json()
            # If the backend fell back to Mock, the test_cases usually have MOCK-TC in test_id
            print("Response explanation:", data.get("ai_explanation"))
        else:
            print("ERROR", res.text)
            
    finally:
        await client.aclose()

if __name__ == "__main__":
    asyncio.run(test_analyze_pr())
