import "dotenv/config";
import mysql from "mysql2/promise";
import { mysqlOptions } from "../netlify/functions/mysql-options";
import bcrypt from "bcryptjs";
const { DATABASE_URL, ADMIN_EMAIL, ADMIN_INITIAL_PASSWORD } = process.env;
if (!DATABASE_URL || !ADMIN_EMAIL || !ADMIN_INITIAL_PASSWORD)
  throw new Error(
    "Set DATABASE_URL, ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD first.",
  );
if (ADMIN_EMAIL.toLowerCase() !== "ranidilli1970@gmail.com")
  throw new Error("Only the confirmed owner email may be provisioned.");
if (ADMIN_INITIAL_PASSWORD.length < 14)
  throw new Error("Initial password must be at least 14 characters.");
const db = await mysql.createConnection({
  ...mysqlOptions(DATABASE_URL),
  connectionLimit: undefined,
  waitForConnections: undefined,
  queueLimit: undefined,
  enableKeepAlive: undefined,
});
try {
  const hash = await bcrypt.hash(ADMIN_INITIAL_PASSWORD, 12);
  await db.execute(
    "INSERT INTO admins(email,password_hash) VALUES(?,?) ON DUPLICATE KEY UPDATE password_hash=VALUES(password_hash),active=TRUE",
    [ADMIN_EMAIL, hash],
  );
  console.log(
    "Owner account provisioned. Remove ADMIN_INITIAL_PASSWORD from environment after setup.",
  );
} finally {
  await db.end();
}
