import "dotenv/config";
import mysql from "mysql2/promise";
import { mysqlOptions } from "../netlify/functions/mysql-options";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
const url = process.env.DATABASE_URL;
if (!url) throw new Error("Set DATABASE_URL before running migrations.");

/** Split at SQL statement delimiters without treating quoted semicolons as delimiters. */
function splitSqlStatements(sql: string): string[] {
  const statements: string[] = [];
  let current = "";
  let quote: "'" | '"' | "`" | null = null;
  let lineComment = false;
  let blockComment = false;

  for (let i = 0; i < sql.length; i += 1) {
    const char = sql[i];
    const next = sql[i + 1];

    if (lineComment) {
      if (char === "\n") {
        lineComment = false;
        current += char;
      }
      continue;
    }
    if (blockComment) {
      if (char === "*" && next === "/") {
        blockComment = false;
        i += 1;
      }
      continue;
    }
    if (quote) {
      current += char;
      if (char === "\\" && next !== undefined) {
        current += next;
        i += 1;
      } else if (char === quote) {
        if (next === quote) {
          current += next;
          i += 1;
        } else {
          quote = null;
        }
      }
      continue;
    }

    if (char === "'" || char === '"' || char === "`") {
      quote = char;
      current += char;
    } else if (char === "-" && next === "-" && /\s/.test(sql[i + 2] || "")) {
      lineComment = true;
      i += 1;
    } else if (char === "#") {
      lineComment = true;
    } else if (char === "/" && next === "*") {
      blockComment = true;
      i += 1;
    } else if (char === ";") {
      if (current.trim()) statements.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  if (quote)
    throw new Error("Migration contains an unterminated quoted value.");
  if (blockComment)
    throw new Error("Migration contains an unterminated block comment.");
  if (current.trim()) statements.push(current.trim());
  return statements;
}

const connection = await mysql.createConnection({
  ...mysqlOptions(url),
  connectionLimit: undefined,
  waitForConnections: undefined,
  queueLimit: undefined,
  enableKeepAlive: undefined,
});
try {
  await connection.query(
    `CREATE TABLE IF NOT EXISTS schema_migrations(version VARCHAR(190) PRIMARY KEY,applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  );
  const dir = path.resolve("migrations");
  for (const name of (await readdir(dir))
    .filter((x) => x.endsWith(".sql"))
    .sort()) {
    const [[row]]: any = await connection.query(
      "SELECT version FROM schema_migrations WHERE version=?",
      [name],
    );
    if (row) continue;
    const sql = await readFile(path.join(dir, name), "utf8");
    const statements = splitSqlStatements(sql);
    try {
      for (const stmt of statements) await connection.query(stmt);
    } catch (error) {
      console.error(
        `Failed while applying ${name}; it remains unrecorded and can be resumed.`,
      );
      throw error;
    }
    await connection.query("INSERT INTO schema_migrations(version) VALUES(?)", [
      name,
    ]);
    console.log(`Applied ${name}`);
  }
} finally {
  await connection.end();
}
