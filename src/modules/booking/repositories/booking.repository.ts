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

const decreaseAvailableSeats = async (
  client: PoolClient,
  eventId: number,
  ticketsBooked: number
) => {
  const result = await client.query(
    `
      UPDATE events
      SET available_seats = available_seats - $1
      WHERE id = $2
        AND available_seats >= $1
      RETURNING *
    `,
    [ticketsBooked, eventId]
  );

  return result;
};

const insertBooking = async (
  client: PoolClient,
  eventId: number,
  attendeeId: number,
  ticketsBooked: number
) => {
  const result = await client.query(
    `
      INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price
      )
      SELECT
        id,
        $2,
        $3::integer,
        price * ($3::integer)::numeric
      FROM events
      WHERE id = $1
      RETURNING *
    `,
    [eventId, attendeeId, ticketsBooked]
  );

  return result;
};

const getMyBookings = async (attendeeId: number) => {
  const result = await pool.query(
    `
      SELECT
        b.id,
        b.event_id,
        b.attendee_id,
        b.tickets_booked,
        b.total_price,
        b.status,
        b.created_at,
        json_build_object(
          'id', e.id,
          'title', e.title,
          'date', e.date,
          'location', e.location
        ) AS event
      FROM bookings AS b
      JOIN events AS e
        ON b.event_id = e.id
      WHERE b.attendee_id = $1
      ORDER BY b.created_at DESC
    `,
    [attendeeId]
  );

  return result;
};
const getBookingForCancellation = async (
  client: PoolClient,
  bookingId: number
) => {
  const result = await client.query(
    `
      SELECT
        b.*,
        e.date AS event_date
      FROM bookings AS b
      JOIN events AS e
        ON b.event_id = e.id
      WHERE b.id = $1
      FOR UPDATE OF b, e
    `,
    [bookingId]
  );

  return result;
};

const cancelBooking = async (client: PoolClient, bookingId: number) => {
  const result = await client.query(
    `
      UPDATE bookings
      SET status = 'cancelled'
      WHERE id = $1
      RETURNING
        id,
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status,
        created_at,
        updated_at
    `,
    [bookingId]
  );

  return result;
};

const increaseAvailableSeats = async (
  client: PoolClient,
  eventId: number,
  ticketsBooked: number
) => {
  const result = await client.query(
    `
      UPDATE events
      SET available_seats = available_seats + $1
      WHERE id = $2
      RETURNING id
    `,
    [ticketsBooked, eventId]
  );

  return result;
};
export const bookingRepository = {
  getEventForBooking,
  createBookingTransaction,
  decreaseAvailableSeats,
  insertBooking,
  getMyBookings,
  getBookingForCancellation,
  cancelBooking,
  increaseAvailableSeats
};