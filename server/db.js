import process from 'node:process';
import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
  host: process.env.DB_HOST ?? 'localhost',
  user: process.env.DB_USER ?? 'root',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_NAME ?? 'recipe_db',
  waitForConnections: true,
  connectionLimit: 10,

  allowPublicKeyRetrieval: true,
});
