import os
import asyncio
from dotenv import load_dotenv

load_dotenv(override=True)

import httpx
# Setup database manually for testing
from database import connect_to_mongo, close_mongo_connection
from services.ai_agent import generate_qa_analysis

async def direct_test():
    await connect_to_mongo()
    try:
        url = "https://github.com/heygen-com/hyperframes/pull/327.diff"
        async with httpx.AsyncClient() as client:
            diff_res = await client.get(url, follow_redirects=True)
            diff = diff_res.text
            
        print("Diff fetched:", len(diff))
        
        # Call directly
        result = await generate_qa_analysis("pr", f"CODE CHANGES:\n{diff}")
        print("Result priority modules:", result.get("impacted_modules"))
        
    finally:
        await close_mongo_connection()

if __name__ == "__main__":
    asyncio.run(direct_test())
