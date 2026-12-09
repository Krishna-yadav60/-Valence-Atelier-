import fs from "node:fs";
import path from "node:path";

export type SqlParam = string | number | boolean | null;

export interface DbClient {
  dialect: "sqlite" | "postgres";
  queryAll<T = Record<string, unknown>>(sql: string, params?: SqlParam[]): Promise<T[]>;
  queryOne<T = Record<string, unknown>>(sql: string, params?: SqlParam[]): Promise<T | null>;
  execute(sql: string, params?: SqlParam[]): Promise<{ changes: number }>;
  execRaw(sql: string): Promise<void>;
}

function toSqliteSql(sql: string): string {
  // Replace $1, $2 ... placeholders with ? for node:sqlite
  return sql.replace(/\$\d+/g, "?");
}

function normalizeSqliteParams(params: SqlParam[] = []): (string | number | null)[] {
  return params.map((p) => {
    if (typeof p === "boolean") return p ? 1 : 0;
    if (p === undefined) return null;
    return p;
  });
}

let cachedClient: DbClient | null = null;
let initPromise: Promise<DbClient> | null = null;

async function createSqliteClient(): Promise<DbClient> {
  // Dynamic require avoids Next.js static bundler complaints on node:sqlite
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { DatabaseSync } = require("node:sqlite") as typeof import("node:sqlite");

  const configuredPath = process.env.DATABASE_PATH || "./data/valence.db";
  const resolvedPath = path.isAbsolute(configuredPath)
    ? configuredPath
    : path.resolve(process.cwd(), configuredPath);

  fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
  const db = new DatabaseSync(resolvedPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA busy_timeout = 5000;");

  return {
    dialect: "sqlite",
    async queryAll<T = Record<string, unknown>>(sql: string, params: SqlParam[] = []): Promise<T[]> {
      const stmt = db.prepare(toSqliteSql(sql));
      const rows = stmt.all(...normalizeSqliteParams(params)) as Record<string, unknown>[];
      return rows.map((row) => ({ ...row }) as T);
    },
    async queryOne<T = Record<string, unknown>>(sql: string, params: SqlParam[] = []): Promise<T | null> {
      const stmt = db.prepare(toSqliteSql(sql));
      const row = stmt.get(...normalizeSqliteParams(params)) as Record<string, unknown> | undefined;
      return row ? ({ ...row } as T) : null;
    },
    async execute(sql: string, params: SqlParam[] = []): Promise<{ changes: number }> {
      const stmt = db.prepare(toSqliteSql(sql));
      const res = stmt.run(...normalizeSqliteParams(params));
      return { changes: Number(res.changes ?? 0) };
    },
    async execRaw(sql: string): Promise<void> {
      db.exec(sql);
    },
  };
}

async function createPostgresClient(databaseUrl: string): Promise<DbClient> {
  const { Pool } = await import("pg");
  const pool = new Pool({
    connectionString: databaseUrl,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 8000,
  });

  return {
    dialect: "postgres",
    async queryAll<T = Record<string, unknown>>(sql: string, params: SqlParam[] = []): Promise<T[]> {
      const res = await pool.query(sql, params);
      return res.rows as T[];
    },
    async queryOne<T = Record<string, unknown>>(sql: string, params: SqlParam[] = []): Promise<T | null> {
      const res = await pool.query(sql, params);
      return (res.rows[0] as T) ?? null;
    },
    async execute(sql: string, params: SqlParam[] = []): Promise<{ changes: number }> {
      const res = await pool.query(sql, params);
      return { changes: res.rowCount ?? 0 };
    },
    async execRaw(sql: string): Promise<void> {
      await pool.query(sql);
    },
  };
}

export async function getDb(): Promise<DbClient> {
  if (cachedClient) return cachedClient;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const dbUrl = process.env.DATABASE_URL?.trim();
    const isPostgres =
      Boolean(dbUrl) &&
      (dbUrl!.startsWith("postgres://") || dbUrl!.startsWith("postgresql://"));

    const client = isPostgres
      ? await createPostgresClient(dbUrl!)
      : await createSqliteClient();

    const { ensureSchema } = await import("./schema");
    await ensureSchema(client);

    const { ensureSeedData } = await import("./seed");
    await ensureSeedData(client);

    cachedClient = client;
    return client;
  })();

  return initPromise;
}
