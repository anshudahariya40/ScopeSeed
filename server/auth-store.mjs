import pg from "pg";

const { Pool } = pg;
const databaseUrl = process.env.DATABASE_URL?.trim();
const pool = databaseUrl
  ? new Pool({
      connectionString: databaseUrl,
      ssl:
        process.env.DATABASE_SSL === "false"
          ? false
          : { rejectUnauthorized: false },
      max: 10,
    })
  : null;

export const persistentAuth = Boolean(pool);

export async function initializeAuthStore() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS auth_users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS auth_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ NOT NULL
    );
  `);
  await pool.query(
    "CREATE INDEX IF NOT EXISTS auth_sessions_expires_idx ON auth_sessions(expires_at)",
  );
}

export async function ensureDemoAccount(user) {
  if (!pool) return;
  await pool.query(
    `INSERT INTO auth_users (id, email, name, role, password_salt, password_hash)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (email) DO UPDATE SET
       name = EXCLUDED.name,
       role = EXCLUDED.role,
       password_salt = EXCLUDED.password_salt,
       password_hash = EXCLUDED.password_hash`,
    [
      user.id,
      user.email,
      user.name,
      user.role,
      user.password.salt,
      user.password.hash,
    ],
  );
}

export async function findAuthUserByEmail(email) {
  if (!pool) return null;
  const result = await pool.query(
    "SELECT id, email, name, role, password_salt, password_hash FROM auth_users WHERE email = $1",
    [email],
  );
  return result.rows[0] ?? null;
}

export async function createAuthUser(user) {
  if (!pool) throw new Error("PostgreSQL authentication is not configured.");
  await pool.query(
    `INSERT INTO auth_users (id, email, name, role, password_salt, password_hash)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      user.id,
      user.email,
      user.name,
      user.role,
      user.password.salt,
      user.password.hash,
    ],
  );
  return user;
}

export async function createAuthSession(sessionId, userId, expiresAt) {
  if (!pool) return;
  await pool.query(
    "INSERT INTO auth_sessions (id, user_id, expires_at) VALUES ($1, $2, to_timestamp($3 / 1000.0))",
    [sessionId, userId, expiresAt],
  );
}

export async function findAuthSession(sessionId) {
  if (!pool) return null;
  const result = await pool.query(
    `SELECT s.id, s.expires_at, u.id AS user_id, u.role
     FROM auth_sessions s
     JOIN auth_users u ON u.id = s.user_id
     WHERE s.id = $1`,
    [sessionId],
  );
  const row = result.rows[0];
  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await pool.query("DELETE FROM auth_sessions WHERE id = $1", [sessionId]);
    return null;
  }
  return { id: row.user_id, role: row.role };
}

export async function deleteAuthSession(sessionId) {
  if (!sessionId) return;
  if (pool) {
    await pool.query("DELETE FROM auth_sessions WHERE id = $1", [sessionId]);
  }
}

export async function closeAuthStore() {
  if (pool) await pool.end();
}
