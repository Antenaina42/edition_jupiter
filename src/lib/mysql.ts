import mysql, { type Pool } from "mysql2/promise";

const globalForMysql = globalThis as unknown as {
  mysqlPool: Pool | undefined;
};

function sanitizeMysql2Uri(rawUri: string): string {
  try {
    const parsed = new URL(rawUri);
    // Strip Prisma-specific connection pool params so mysql2 never warns
    for (const key of [
      "connection_limit",
      "pool_timeout",
      "connect_timeout",
      "socket_timeout",
      "schema",
    ]) {
      parsed.searchParams.delete(key);
    }
    return parsed.toString();
  } catch {
    return rawUri;
  }
}

export function getMysqlPool(): Pool {
  if (!globalForMysql.mysqlPool) {
    const rawUri = process.env.DATABASE_URL;
    if (!rawUri) {
      throw new Error("DATABASE_URL is not configured.");
    }
    globalForMysql.mysqlPool = mysql.createPool({
      uri: sanitizeMysql2Uri(rawUri),
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 10000,
    });
  }
  return globalForMysql.mysqlPool;
}

export async function testMysqlConnection(): Promise<boolean> {
  const pool = getMysqlPool();
  await pool.query("SELECT 1");
  return true;
}
