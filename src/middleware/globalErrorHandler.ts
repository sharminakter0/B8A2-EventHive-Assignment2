import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import AppError from "../utils/appError.js";

const globalErrorHandler = (
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Zod Validation Error
  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: "Validation Error",
      errors: error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  // Custom Application Error
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  // Unexpected Error
  console.error("Unexpected Error:", error);

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
};

export default globalErrorHandler;