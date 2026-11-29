import { Router } from "express";
import { eventController } from "../controllers/event.controller.js";
import auth from "../../../middleware/auth.js";

const router = Router();

router.post("/", auth("organizer"), eventController.createEvent);
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventById);
router.patch("/:id", auth("organizer"), eventController.updateEvent);
router.delete("/:id", auth("organizer"), eventController.deleteEvent);
export default router;