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

export const eventService = {
  createEvent,
  getAllEvents,
  getEventById,
};