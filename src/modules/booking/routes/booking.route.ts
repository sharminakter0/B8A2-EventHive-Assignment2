import { Router } from "express";
import { bookingController } from "../controllers/booking.controller.js";
import auth from "../../../middleware/auth.js";

const router = Router();


router.post("/", auth("attendee", "organizer"), bookingController.createBooking);
router.get("/", auth("attendee", "organizer"), bookingController.getMyBookings);
router.patch( "/:id/cancel",auth("attendee", "organizer"),bookingController.cancelBooking);

export default router;