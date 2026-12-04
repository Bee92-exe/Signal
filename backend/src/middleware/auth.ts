import type { Request, Response, NextFunction } from "express";
import { db } from "../lib/db.js";
import { verifyToken } from "../lib/jwt.js";
import { AppError, toApiError } from "../lib/errors.js";
import { isStaff } from "../lib/validators.js";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface AuthedRequest extends Request {
  user?: AuthUser;
}

export async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7).trim() : null;
    if (!token) throw new AppError("UNAUTHORIZED", "Authentication required.", 401);

    const payload = await verifyToken(token);
    if (!payload) throw new AppError("UNAUTHORIZED", "Invalid or expired session token.", 401);

    const user = await db.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, name: true, email: true, role: true },
    });
    if (!user) throw new AppError("UNAUTHORIZED", "User not found.", 401);

    req.user = user;
    next();
  } catch (err) {
    const { body, status } = toApiError(err);
    res.status(status).json(body);
  }
}

export function requireStaff(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.user || !isStaff(req.user.role)) {
    const { body, status } = toApiError(
      new AppError("FORBIDDEN", "Staff role required.", 403)
    );
    res.status(status).json(body);
    return;
  }
  next();
}
