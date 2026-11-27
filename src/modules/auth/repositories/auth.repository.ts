import { pool } from "../../../db/index.js";
import type { IUser } from "../../../types/index.js";

const createUser = async (userData: Partial<IUser>) => {
  const { name, email, password, role } = userData;

  const result = await pool.query(
    `
      INSERT INTO users (name, email, password, role)
      VALUES ($1, $2, $3, COALESCE($4, 'attendee'))
      RETURNING id, name, email, password, role, created_at, updated_at
    `,
    [name, email, password, role]
  );

  return result;
};

const findUserByEmail = async (email: string) => {
  const result = await pool.query(
    `SELECT * FROM users WHERE email = $1`,
    [email]
  );

  return result;
};

export const authRepository = {
  createUser,
  findUserByEmail,
};