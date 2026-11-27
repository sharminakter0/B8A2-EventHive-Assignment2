
import express, { type Request, type Response } from "express";

const app = express();

// Middleware
app.use(express.json());

// Basic health check
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running!",
  });
});

export default app;
