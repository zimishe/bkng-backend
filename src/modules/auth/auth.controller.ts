import type { Request, Response } from "express";
import * as authService from "./auth.service";

const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  // Frontend and API are on different sites in production, which requires SameSite=None (and Secure)
  sameSite: isProduction ? ("none" as const) : ("strict" as const),
  path: "/",
};

export const signup = async (req: Request, res: Response) => {
  const { email, firstName, lastName, password } = req.body;

  await authService.signup({ firstName, lastName, email, password });

  res.status(201).json({ message: "User registered successfully!" });
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const token = await authService.login({ email, password });

  res.cookie("jwt", token, {
    ...cookieOptions,
    maxAge: 1000 * 60 * 60, // 1 hour in milliseconds
  });

  res.status(200).json({ message: "User logged in successfully!" });
};

export const logout = (_req: Request, res: Response) => {
  // Options must match the ones used in login, otherwise the browser keeps the cookie
  res.clearCookie("jwt", cookieOptions);

  res.status(200).json({ message: "User logged out successfully!" });
};
