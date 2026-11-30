import express, { type Request, type Response } from "express";
import authRouter from "./modules/auth/routes/auth.route.js";
import globalErrorHandler from "./middleware/globalErrorHandler.js";
import eventRouter from "./modules/event/routes/event.route.js";
import bookingRouter from "./modules/booking/routes/booking.route.js";

const app = express();

// Middleware
app.use(express.json());


// api route
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);



// global error handler
app.use(globalErrorHandler)
// Basic test
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running!",
  });
});

export default app;
