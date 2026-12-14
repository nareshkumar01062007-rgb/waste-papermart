import mysql from "mysql2/promise";
import { mysqlOptions } from "./mysql-options";
let pool: mysql.Pool | undefined;
export function db() {
  if (!process.env.DATABASE_URL)
    throw new Error("DATABASE_URL is not configured");
  return (pool ??= mysql.createPool(mysqlOptions(process.env.DATABASE_URL)));
}
