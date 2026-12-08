import json
import os
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit

import asyncpg
from dotenv import load_dotenv

load_dotenv()

# Pooled Neon URL (host has "-pooler") for app traffic.
DATABASE_URL = os.getenv("DATABASE_URL")
# Direct URL for schema migrations; derived from the pooled one if not given.
DATABASE_URL_UNPOOLED = os.getenv("DATABASE_URL_UNPOOLED")

MIGRATIONS_DIR = Path(__file__).parent / "migrations"

_pool: asyncpg.Pool | None = None


def _strip_query(url: str) -> str:
    # asyncpg would forward unknown params like channel_binding as server
    # settings and fail, so drop the query string and pass ssl explicitly.
    parts = urlsplit(url)
    return urlunsplit((parts.scheme, parts.netloc, parts.path, "", ""))


def _direct_url() -> str:
    if DATABASE_URL_UNPOOLED:
        return _strip_query(DATABASE_URL_UNPOOLED)
    return _strip_query(DATABASE_URL).replace("-pooler.", ".", 1)


async def _init_connection(conn: asyncpg.Connection):
    # Return jsonb columns as Python lists/dicts instead of strings.
    await conn.set_type_codec("jsonb", encoder=json.dumps, decoder=json.loads, schema="pg_catalog")


async def run_migrations():
    conn = await asyncpg.connect(_direct_url(), ssl="require")
    try:
        for f in sorted(MIGRATIONS_DIR.glob("*.sql")):
            await conn.execute(f.read_text(encoding="utf-8"))
    finally:
        await conn.close()


async def connect_db():
    global _pool
    if not DATABASE_URL:
        raise RuntimeError("DATABASE_URL is not set (see backend/.env.example)")
    await run_migrations()
    _pool = await asyncpg.create_pool(
        _strip_query(DATABASE_URL),
        ssl="require",
        min_size=1,
        max_size=10,
        # Neon's pooler is PgBouncer in transaction mode, which can't keep
        # per-connection prepared statements.
        statement_cache_size=0,
        init=_init_connection,
    )
    print("Connected to Neon Postgres.")


async def close_db():
    if _pool:
        await _pool.close()
        print("Closed Postgres pool.")


def get_pool() -> asyncpg.Pool:
    if _pool is None:
        raise RuntimeError("Database pool not initialised")
    return _pool
