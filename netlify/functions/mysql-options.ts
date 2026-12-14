import type { ConnectionOptions } from "mysql2/promise";
export function mysqlOptions(connectionString: string): ConnectionOptions {
  const u = new URL(connectionString);
  return {
    host: u.hostname,
    port: Number(u.port || 4000),
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: u.pathname.replace(/^\//, ""),
    waitForConnections: true,
    connectionLimit: 3,
    queueLimit: 12,
    enableKeepAlive: true,
    ssl: { rejectUnauthorized: true, minVersion: "TLSv1.2" },
  };
}
