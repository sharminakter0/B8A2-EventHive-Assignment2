import { z } from "zod";
import { eventRepository } from "../repositories/event.repository.js";
import AppError from "../../../utils/appError.js";

const createEventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required"),
  date: z.coerce.date(),
  location: z.string().min(1, "Location is required"),
  total_seats: z.number().int().positive(),
  price: z.number().nonnegative(),
});

const createEvent = async (payload: unknown, organizerId: number) => {
  const validatedData = createEventSchema.parse(payload);

  const result = await eventRepository.createEvent({
    ...validatedData,
    organizer_id: organizerId,
  });

  return result.rows[0];
};

const getAllEvents = async (search?: string) => {
  const result = await eventRepository.getAllEvents(search);

  return result.rows;
};

const getEventById = async (id: number) => {
  const result = await eventRepository.getEventById(id);

  if (result.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  return result.rows[0];
};

const updateEventSchema = z
  .object({
    title: z.string().min(1).optional(),
    description: z.string().min(1).optional(),
    category: z.string().min(1).optional(),
    date: z.coerce.date().optional(),
    location: z.string().min(1).optional(),
    total_seats: z.number().int().positive().optional(),
    price: z.number().nonnegative().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

const updateEvent = async (
  id: number,
  organizerId: number,
  payload: unknown
) => {
  const validatedData = updateEventSchema.parse(payload);

  return await eventRepository.updateEventTransaction(
    async (client) => {
      // 1. Lock event row
      const existingEvent =
        await eventRepository.getEventForUpdate(client, id);

      if (existingEvent.rows.length === 0) {
        throw new AppError(404, "Event not found");
      }

      const event = existingEvent.rows[0];

      if (event.organizer_id !== organizerId) {
        throw new AppError(
          403,
          "You do not have permission to update this event"
        );
      }

      let updateData: Record<string, unknown> = {
        ...validatedData,
      };

      if (validatedData.total_seats !== undefined) {
        const soldTickets =
          await eventRepository.getConfirmedTickets(id, client);

        if (validatedData.total_seats < soldTickets) {
          throw new AppError(
            400,
            "Total seats cannot be less than already booked tickets"
          );
        }

        updateData.available_seats =
          validatedData.total_seats - soldTickets;
      }

      const result = await eventRepository.updateEvent(
        client,
        id,
        organizerId,
        updateData
      );

      return result.rows[0];
    }
  );
};

const deleteEvent = async (
  id: number,
  organizerId: number
) => {
  return await eventRepository.createEventTransaction(
    async (client) => {
    
      const existingEvent =
        await eventRepository.getEventForUpdate(client, id);

      if (existingEvent.rows.length === 0) {
        throw new AppError(404, "Event not found");
      }

      const event = existingEvent.rows[0];

      if (event.organizer_id !== organizerId) {
        throw new AppError(
          403,
          "You do not have permission to delete this event"
        );
      }

      const soldTickets =
        await eventRepository.getConfirmedTickets(id, client);

      if (soldTickets > 0) {
        throw new AppError(
          400,
          "Cannot delete event with confirmed bookings"
        );
      }
      await eventRepository.deleteEvent(client, id);

      return null;
    }
  );
};
export const eventService = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent
 
};