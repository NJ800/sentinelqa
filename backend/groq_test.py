import os
import asyncio
from dotenv import load_dotenv
from groq import AsyncGroq

load_dotenv(override=True)

async def test():
    key = os.getenv('GROQ_API_KEY')
    print('Key length:', len(key) if key else 0)
    client = AsyncGroq(api_key=key)
    try:
        resp = await client.chat.completions.create(
            model='llama-3.3-70b-versatile',
            messages=[
                {'role': 'system', 'content': 'You respond in JSON.'},
                {'role': 'user', 'content': 'Test'}
            ],
            response_format={'type': 'json_object'}
        )
        print('OK:', resp.choices[0].message.content)
    except Exception as e:
        print('ERROR:', str(e))

asyncio.run(test())
