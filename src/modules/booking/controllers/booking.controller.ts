import type { Request, Response, NextFunction } from "express";
import { bookingService } from "../services/booking.service.js";
import AppError from "../../../utils/appError.js";

const createBooking = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await bookingService.createBooking(
      req.body,
      req.user!.id,
      req.user!.role
    );

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


const getMyBookings = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await bookingService.getMyBookings(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      throw new AppError(400, "Invalid booking ID");
    }

    const result = await bookingService.cancelBooking(
      bookingId,
      req.user!.id
    );

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
export const bookingController = {
  createBooking,
  getMyBookings,
  cancelBooking
};