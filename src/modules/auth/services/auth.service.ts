import bcrypt from "bcrypt";
import { z } from "zod";
import { authRepository } from "../repositories/auth.repository.js";
import AppError from "../../../utils/appError.js";

const signupSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["attendee", "organizer"]).optional(),
});

const signup = async (payload: unknown) => {
  // Validate user input
  const validatedData = signupSchema.parse(payload);

  // Check duplicate email
  const existingUser = await authRepository.findUserByEmail(
    validatedData.email
  );

  if (existingUser.rows.length > 0) {
    throw new AppError(409, "Email already exists");
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(validatedData.password, 10);

  // Create user
  const result = await authRepository.createUser({
  name: validatedData.name,
  email: validatedData.email,
  password: hashedPassword,
  role: validatedData.role ?? "attendee",
});
  // Never return password
  const { password, ...userWithoutPassword } = result.rows[0];

  return userWithoutPassword;
};

export const authService = {
  signup,
};