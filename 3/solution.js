import { createPool, sql } from 'slonik';
import { databaseUrl } from './database.js';

export default async (book) => {
  const pool = await createPool(databaseUrl);

  try {
    await pool.query(sql`
      INSERT INTO books (title, author)
      VALUES (${book.title}, ${book.author})
    `);
  } finally {
    await pool.end();
  }
};
