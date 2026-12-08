import { createPool, sql } from 'slonik';
import { databaseUrl } from './database.js';

export default async (articles) => {
  const pool = await createPool(databaseUrl);

  try {
    const result = await pool.query(sql`
      INSERT INTO articles (title, description)
      VALUES ${sql.join(
        articles.map(
          (article) => sql`(${article.title}, ${article.description})`
        ),
        sql`, `
      )}
      RETURNING id
    `);

    return result.rows.map((row) => row.id);
  } finally {
    await pool.end();
  }
};
