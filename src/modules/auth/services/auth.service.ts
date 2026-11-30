import bcrypt from "bcrypt";
import { z } from "zod";
import { authRepository } from "../repositories/auth.repository.js";
import AppError from "../../../utils/appError.js";
import jwt, { type SignOptions } from "jsonwebtoken";
import config from "../../../config/index.js";

const signupSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["attendee", "organizer"]).optional(),
});
const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});
const signup = async (payload: unknown) => { 

  const validatedData = signupSchema.parse(payload);
  const existingUser = await authRepository.findUserByEmail(
    validatedData.email
  );

  if (existingUser.rows.length > 0) {
    throw new AppError(409, "Email already exists");
  }
  const hashedPassword = await bcrypt.hash(validatedData.password, 10);

 let result;

try {
  result = await authRepository.createUser({
    name: validatedData.name,
    email: validatedData.email,
    password: hashedPassword,
    role: validatedData.role ?? "attendee",
  });
} catch (error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  ) {
    throw new AppError(409, "Email already exists");
  }

  throw error;
}
  // Never return password
  const { password, ...userWithoutPassword } = result.rows[0];

  return userWithoutPassword;
};
const login = async (payload: unknown) => {

  const validatedData = loginSchema.parse(payload);
  const result = await authRepository.findUserByEmail(
    validatedData.email
  );

  const user = result.rows[0];

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordMatched = await bcrypt.compare(
    validatedData.password,
    user.password
  );

  if (!isPasswordMatched) {
    throw new AppError(401, "Invalid email or password");
  }

const tokenPayload = {
  id: user.id,
  role: user.role,
};

const jwtOptions: SignOptions = {
  expiresIn: (config.jwt_expires_in ?? "7d") as SignOptions["expiresIn"] & {},
};

const token = jwt.sign(
  tokenPayload,
  config.jwt_secret as string,
  jwtOptions
);

  // Remove password from user response
  const { password, ...userWithoutPassword } = user;

  return {
    token,
    user: {
      id: userWithoutPassword.id,
      name: userWithoutPassword.name,
      email: userWithoutPassword.email,
      role: userWithoutPassword.role,
    },
  };
};
export const authService = {
  signup,
  login
};