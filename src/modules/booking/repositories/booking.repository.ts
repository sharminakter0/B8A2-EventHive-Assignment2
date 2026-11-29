import { pool } from "../../../db/index.js";
import type { PoolClient } from "pg";

const getEventForBooking = async (
  client: PoolClient,
  eventId: number
) => {
  const result = await client.query(
    `
      SELECT *
      FROM events
      WHERE id = $1
      FOR UPDATE
    `,
    [eventId]
  );

  return result;
};

const createBookingTransaction = async <T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await callback(client);

    await client.query("COMMIT");

    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
export const bookingRepository = {
  getEventForBooking,
  createBookingTransaction
};