import express, { type Request, type Response } from "express";
import authRouter from "./modules/auth/routes/auth.route.js";

const app = express();

// Middleware
app.use(express.json());

// api route
app.use("/api/v1/auth", authRouter);

// Basic test
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running!",
  });
});

export default app;
