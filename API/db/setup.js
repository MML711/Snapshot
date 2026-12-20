// Creates the local database named in .env (if it doesn't exist yet) and
// applies db/schema.sql to it. Safe to run more than once: existing tables
// and data are left untouched.
//
// Usage, from the API folder:  npm run db:setup

import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mysql from "mysql2/promise";
import { localOptions } from "./localOptions.js";

const { MYSQL_HOST, MYSQL_PASSWORD, MYSQL_DATABASE } = process.env;

const schemaPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "schema.sql"
);

async function main() {
  // MYSQL_PASSWORD may be empty (a local root user without one), so only
  // check that it's set at all.
  const missing = ["MYSQL_HOST", "MYSQL_USER", "MYSQL_DATABASE"]
    .filter((name) => !process.env[name])
    .concat(MYSQL_PASSWORD === undefined ? ["MYSQL_PASSWORD"] : []);

  if (missing.length > 0) {
    console.error(
      `Missing ${missing.join(", ")} in API/.env. ` +
        "Copy .env.example to .env and fill in your MySQL details."
    );
    process.exit(1);
  }

  let connection;
  try {
    // No database yet: ours may not exist.
    connection = await mysql.createConnection({
      ...localOptions(),
      multipleStatements: true,
    });

    const [rows] = await connection.query(
      "SELECT 1 FROM information_schema.SCHEMATA WHERE SCHEMA_NAME = ?",
      [MYSQL_DATABASE]
    );

    // A database name can't be a query parameter; ?? quotes it as an
    // identifier instead.
    if (rows.length === 0) {
      await connection.query(
        "CREATE DATABASE ?? CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci",
        [MYSQL_DATABASE]
      );
      console.log(`Created database "${MYSQL_DATABASE}".`);
    } else {
      console.log(`Database "${MYSQL_DATABASE}" already exists.`);
    }

    await connection.query("USE ??", [MYSQL_DATABASE]);
    await connection.query(fs.readFileSync(schemaPath, "utf8"));
    console.log("Schema applied. The database is ready.");
  } catch (err) {
    console.error(`Database setup failed: ${err.message}`);
    if (err.code === "ER_ACCESS_DENIED_ERROR") {
      console.error("Check MYSQL_USER and MYSQL_PASSWORD in API/.env.");
    } else if (err.code === "ECONNREFUSED") {
      console.error(`Nothing is listening on ${MYSQL_HOST}. Is MySQL running?`);
    }
    process.exitCode = 1;
  } finally {
    await connection?.end();
  }
}

main();
