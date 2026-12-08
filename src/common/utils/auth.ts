import jwt from "jsonwebtoken";
import type { Request } from "express";
import { UnauthorizedError } from "../errors/unauthorized-error";

const JWT_SECRET = process.env.JWT_SECRET || "";
const JWT_EXPIRY = "1h";

export const generateJWT = (userId: string) => {
  const token = jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRY });

  return token;
};

// Returns the authenticated user's id (set by authMiddleware) or throws 401
export const getUserId = (req: Request): string => {
  if (!req.user) {
    throw new UnauthorizedError();
  }

  return req.user.getDataValue("id");
};
