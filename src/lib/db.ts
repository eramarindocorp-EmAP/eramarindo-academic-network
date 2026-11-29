import { Pool, type QueryResult, type QueryResultRow } from "pg";

let pool: Pool | undefined;

/**
 * Server-only Neon PostgreSQL connection pool.
 * Never import this module from a Client Component or expose DATABASE_URL.
 */
export function getDbPool(): Pool {
  if (typeof window !== "undefined") {
    throw new Error("Database access is server-only.");
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  pool ??= new Pool({
    connectionString,
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    application_name: "eramarindo-academic-network",
  });

  return pool;
}

/** Always use parameterized queries; never interpolate user input into SQL. */
export function dbQuery<Row extends QueryResultRow = QueryResultRow>(
  text: string,
  values: unknown[] = [],
): Promise<QueryResult<Row>> {
  return getDbPool().query<Row>(text, values);
}
