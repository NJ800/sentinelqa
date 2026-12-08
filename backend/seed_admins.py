"""
Seed script to create 2 admin users in MongoDB.
Run: python seed_admins.py
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import bcrypt
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

async def seed():
    client = AsyncIOMotorClient(MONGO_URI)
    db = client.qa_platform

    admins = [
        {
            "name": "Aadit Agarwal",
            "email": "admin@aadit.com",
            "password": hash_password("admin123"),
            "role": "admin"
        },
        {
            "name": "Nikhil Jain",
            "email": "admin@nikhil.com",
            "password": hash_password("admin123"),
            "role": "admin"
        }
    ]

    for admin in admins:
        # Delete existing user with same email (to avoid duplicates)
        await db.users.delete_many({"email": admin["email"]})
        await db.users.insert_one(admin)
        print(f"✅ Created admin: {admin['name']} ({admin['email']})")

    print("\n🔑 Login credentials:")
    print("   1. Email: admin@aadit.com  |  Password: admin123")
    print("   2. Email: admin@nikhil.com |  Password: admin123")

    client.close()

if __name__ == "__main__":
    asyncio.run(seed())
