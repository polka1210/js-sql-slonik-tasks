import { createPool, sql } from 'slonik';
import { databaseUrl } from './database.js';

export default async (user, roomNumber, price) => {
  const pool = await createPool(databaseUrl);

  try {
    await pool.transaction(async (connection) => {
      const userResult = await connection.query(sql`
        INSERT INTO users (username, phone)
        VALUES (${user.username}, ${user.phone})
        RETURNING id
      `);
      const userId = userResult.rows[0].id;

      const roomResult = await connection.query(sql`
        UPDATE rooms
        SET status = 'reserved'
        WHERE room_number = ${roomNumber} AND status = 'free'
        RETURNING id
      `);

      if (roomResult.rowCount === 0) {
        throw new Error('Room is not available or does not exist');
      }
      const roomId = roomResult.rows[0].id;

      await connection.query(sql`
        INSERT INTO orders (user_id, room_id, price)
        VALUES (${userId}, ${roomId}, ${price})
      `);
    });
  } finally {
    await pool.end();
  }
};
