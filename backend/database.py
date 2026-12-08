from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")

class Database:
    client: AsyncIOMotorClient = None
    db = None

db_instance = Database()

async def connect_to_mongo():
    # tz_aware so timestamps are returned with a UTC offset; otherwise the
    # browser reads them as local time and "time ago" is off by hours.
    db_instance.client = AsyncIOMotorClient(MONGO_URI, tz_aware=True)
    db_instance.db = db_instance.client.qa_platform
    # Ensure unique index on email to prevent race conditions during signup
    try:
        await db_instance.db.users.create_index("email", unique=True)
    except Exception as e:
        print(f"Index creation skipped (may already exist or duplicates present): {e}")
    print("Connected to MongoDB.")

async def close_mongo_connection():
    if db_instance.client:
        db_instance.client.close()
        print("Closed MongoDB connection.")

def get_database():
    return db_instance.db
