
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import config from "../config/index.js";
import AppError from "../utils/appError.js";
import type { UserRole } from "../types/index.js";

interface AuthTokenPayload {
  id: number;
  role: UserRole;
}

const auth = (...requiredRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        throw new AppError(401, "You are not authorized");
      }

      const token = authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : authHeader.trim();

      if (!token) {
        throw new AppError(401, "Invalid authorization token");
      }

      const decoded = jwt.verify(
        token,
        config.jwt_secret as string
      );

      if (
        typeof decoded !== "object" ||
        decoded === null ||
        typeof decoded.id !== "number" ||
        !Number.isInteger(decoded.id) ||
        decoded.id <= 0 ||
        !["attendee", "organizer"].includes(decoded.role as string)
      ) {
        throw new AppError(401, "Invalid token payload");
      }

      const user = decoded as AuthTokenPayload;

      if (
        requiredRoles.length > 0 &&
        !requiredRoles.includes(user.role)
      ) {
        throw new AppError(403, "You do not have permission");
      }

      req.user = {
        id: user.id,
        role: user.role,
      };

      next();
    } catch (error) {
      if (error instanceof AppError) {
        next(error);
        return;
      }

      next(new AppError(401, "Invalid or expired token"));
    }
  };
};

export default auth;
