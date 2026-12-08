"""
Seed script to create 2 admin users in Postgres (Neon).
Run: python seed_admins.py
"""
import asyncio
import bcrypt
import database


def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')


async def seed():
    await database.connect_db()  # also applies migrations
    admins = [
        ("Aadit Agarwal", "admin@aadit.com"),
        ("Nikhil Jain", "admin@nikhil.com"),
    ]
    for name, email in admins:
        await database.get_pool().execute(
            """
            INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, 'admin')
            ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name,
                password = EXCLUDED.password, role = 'admin'
            """,
            name, email, hash_password("admin123"),
        )
        print(f"Created admin: {name} ({email})")

    print("\nLogin credentials:")
    print("   1. Email: admin@aadit.com  |  Password: admin123")
    print("   2. Email: admin@nikhil.com |  Password: admin123")
    await database.close_db()


if __name__ == "__main__":
    asyncio.run(seed())
