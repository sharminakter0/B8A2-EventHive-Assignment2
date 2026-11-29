import { Router } from "express";
import { eventController } from "../controllers/event.controller.js";
import auth from "../../../middleware/auth.js";

const router = Router();

router.post("/", auth("organizer"), eventController.createEvent);
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventById);

export default router;