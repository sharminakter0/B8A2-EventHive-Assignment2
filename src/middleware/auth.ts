import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/index.js";
import AppError from "../utils/appError.js";
import type { UserRole } from "../types/index.js";

interface AuthTokenPayload extends JwtPayload {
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
        ? authHeader.split(" ")[1]
        : authHeader;

      if (!token) {
        throw new AppError(401, "Invalid authorization token");
      }

      const decoded = jwt.verify(
        token,
        config.jwt_secret as string
      ) as AuthTokenPayload;

      req.user = {
        id: decoded.id,
        role: decoded.role,
      };

      if (
        requiredRoles.length > 0 &&
        !requiredRoles.includes(decoded.role)
      ) {
        throw new AppError(403, "You do not have permission");
      }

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