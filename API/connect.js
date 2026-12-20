import mysql from "mysql2";

// A pool hands each query a free connection and replaces connections that
// drop (for example when MySQL restarts or closes an idle connection). The
// single shared connection used before crashed the whole API in that case.
const poolOptions = {
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

const config =
  process.env.NODE_ENV === "production"
    ? { uri: process.env.MYSQL_DATABASE_URL, ...poolOptions }
    : {
        host: process.env.MYSQL_HOST,
        user: process.env.MYSQL_USER,
        password: process.env.MYSQL_PASSWORD,
        database: process.env.MYSQL_DATABASE,
        ...poolOptions,
      };

// Promise-based, so route handlers can use async/await and every database
// error reaches the central error handler.
export const db = mysql.createPool(config).promise();
