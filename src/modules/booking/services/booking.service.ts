import { z } from "zod";
import AppError from "../../../utils/appError.js";
import { bookingRepository } from "../repositories/booking.repository.js";

const createBookingSchema = z.object({
  event_id: z.number().int().positive(),
  tickets_booked: z.number().int().positive(),
});

const createBooking = async (
  payload: unknown,
  attendeeId: number,
  userRole: "attendee" | "organizer"
) => {
  
  const validatedData = createBookingSchema.parse(payload);


  return await bookingRepository.createBookingTransaction(
    async (client) => {
    
      const eventResult = await bookingRepository.getEventForBooking(
        client,
        validatedData.event_id
      );

      if (eventResult.rows.length === 0) {
        throw new AppError(404, "Event not found");
      }

      const event = eventResult.rows[0];

      if (
        userRole === "organizer" &&
        event.organizer_id === attendeeId
      ) {
        throw new AppError(
          403,
          "Organizer cannot book their own event"
        );
      }

      if (new Date(event.date).getTime() < Date.now()) {
        throw new AppError(400, "Cannot book a past event");
      }

      if (event.available_seats < validatedData.tickets_booked) {
        throw new AppError(400, "Not enough available seats");
      }

      const seatResult =
        await bookingRepository.decreaseAvailableSeats(
          client,
          validatedData.event_id,
          validatedData.tickets_booked
        );

      if (seatResult.rows.length === 0) {
        throw new AppError(400, "Not enough available seats");
      }

      const bookingResult = await bookingRepository.insertBooking(
        client,
        validatedData.event_id,
        attendeeId,
        validatedData.tickets_booked
      );

      return bookingResult.rows[0];
    }
  );
};

const getMyBookings = async (attendeeId: number) => {
  const result = await bookingRepository.getMyBookings(attendeeId);

  return result.rows;
};

const cancelBooking = async (
  bookingId: number,
  attendeeId: number
) => {
  return await bookingRepository.createBookingTransaction(
    async (client) => {
      
      const bookingResult =
        await bookingRepository.getBookingForCancellation(
          client,
          bookingId
        );

      if (bookingResult.rows.length === 0) {
        throw new AppError(404, "Booking not found");
      }

      const booking = bookingResult.rows[0];

      
      if (booking.attendee_id !== attendeeId) {
        throw new AppError(
          403,
          "You are not allowed to cancel this booking"
        );
      }

      if (booking.status === "cancelled") {
        throw new AppError(409, "Booking is already cancelled");
      }

      if (new Date(booking.event_date).getTime() < Date.now()) {
        throw new AppError(
          400,
          "Past event bookings cannot be cancelled"
        );
      }

      const cancelledBooking =
        await bookingRepository.cancelBooking(client, bookingId);

      await bookingRepository.increaseAvailableSeats(
        client,
        booking.event_id,
        booking.tickets_booked
      );

      return cancelledBooking.rows[0];
    }
  );
};
export const bookingService = {
  createBooking,
  getMyBookings,
  cancelBooking
};