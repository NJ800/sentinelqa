import os
import asyncio
import httpx
from pymongo import MongoClient

async def test_analyze():
    # Attempt to bypass auth or login
    # Wait, we can just use the DB to pull the user or login
    # Actually, simpler: in main.py, the FastAPI server is running.
    # We can just use test credentials to login
    client = httpx.AsyncClient(base_url="http://localhost:8080")
    
    # Let's just create a test user or login with one if it exists
    try:
        user_data = {"email": "test@test.com", "password": "password123", "name": "Test"}
        await client.post("/api/auth/signup", json=user_data)
        
        login_data = {"username": "test@test.com", "password": "password123"}
        resp = await client.post("/api/auth/login", data=login_data)
        token = resp.json().get("access_token")
        
        if not token:
            print("Failed to login", resp.text)
            return
            
        headers = {"Authorization": f"Bearer {token}"}
        
        req = {
            "input_type": "story",
            "content": "Add a login button with Google OAuth",
            "historical_data": ""
        }
        res = await client.post("/api/qa/analyze", json=req, headers=headers, timeout=60.0)
        print("STATUS:", res.status_code)
        
        if res.status_code == 200:
            print("SUCCESS! Output keys:", res.json().keys())
            print("Number of test cases:", len(res.json().get('test_cases', [])))
        else:
            print("FAILED:", res.text)
            
    finally:
        await client.aclose()

if __name__ == "__main__":
    asyncio.run(test_analyze())
