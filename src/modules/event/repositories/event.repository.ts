import type { PoolClient } from "pg";
import { pool } from "../../../db/index.js";


const getEventForUpdate = async (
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

const updateEventTransaction = async <T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> => {
  return await createEventTransaction(callback);
};

const createEventTransaction = async <T>(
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

const createEvent = async (eventData: {
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  price: number;
  organizer_id: number;
}) => {
  const result = await pool.query(
    `
      INSERT INTO events (
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
      RETURNING *
    `,
    [
      eventData.title,
      eventData.description,
      eventData.category,
      eventData.date,
      eventData.location,
      eventData.total_seats,
      eventData.price,
      eventData.organizer_id,
    ]
  );

  return result;
};

const getAllEvents = async (search?: string) => {
  const result = await pool.query(
    `
      SELECT *
      FROM events
      WHERE (
        $1::text IS NULL
        OR title ILIKE '%' || $1 || '%'
        OR description ILIKE '%' || $1 || '%'
      )
      ORDER BY created_at DESC
    `,
    [search ?? null]
  );

  return result;
};

const getEventById = async (id: number) => {
  const result = await pool.query(
    `
      SELECT
        e.*,
        json_build_object(
          'id', u.id,
          'name', u.name,
          'email', u.email
        ) AS organizer
      FROM events AS e
      JOIN users AS u
        ON e.organizer_id = u.id
      WHERE e.id = $1
    `,
    [id]
  );

  return result;
};


const updateEvent = async (
  client: PoolClient,
  id: number,
  organizerId: number,
  updateData: Record<string, unknown>
) => {
  const allowedFields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "available_seats",
    "price",
  ];

  const fields = Object.keys(updateData);

  if (
    fields.length === 0 ||
    fields.some((field) => !allowedFields.includes(field))
  ) {
    throw new Error("Invalid event update fields");
  }

  const values = Object.values(updateData);

  const setQuery = fields
    .map((field, index) => `${field} = $${index + 1}`)
    .join(", ");

  const result = await client.query(
    `
      UPDATE events
      SET ${setQuery}
      WHERE id = $${fields.length + 1}
        AND organizer_id = $${fields.length + 2}
      RETURNING *
    `,
    [...values, id, organizerId]
  );

  return result;
};

const getConfirmedTickets = async (
  eventId: number,
  client?: PoolClient
) => {
  const db = client ?? pool;

  const result = await db.query(
    `
      SELECT COALESCE(SUM(tickets_booked), 0) AS sold_tickets
      FROM bookings
      WHERE event_id = $1
        AND status = 'confirmed'
    `,
    [eventId]
  );

  return Number(result.rows[0].sold_tickets);
};

const deleteEvent = async (
  client: PoolClient,
  id: number
) => {
  const result = await client.query(
    `
      DELETE FROM events
      WHERE id = $1
      RETURNING *
    `,
    [id]
  );

  return result;
};
export const eventRepository = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  getConfirmedTickets,
  deleteEvent,
  createEventTransaction,
  getEventForUpdate,
  updateEventTransaction
};