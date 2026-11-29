import { pool } from "../../../db/index.js";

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
    `SELECT * FROM events WHERE id = $1`,
    [id]
  );

  return result;
};

export const eventRepository = {
  createEvent,
  getAllEvents,
  getEventById,
};