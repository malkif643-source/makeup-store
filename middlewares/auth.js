import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export const auth = (req, res, next) => {
    try {
        const authHeader = req.headers?.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new AppError("auth invalid", 401, "auth");
        }

        const [, token] = authHeader.split(" ");
        if (!token) {
            throw new AppError("auth invalid", 401, "auth");
        }

        const secret = env.JWT_SECRET;
        if (!secret) {
            throw new AppError("auth invalid", 401, "auth");
        }

        const user = jwt.verify(token, secret);
        req.userData = user;
        next();
    } catch (error) {
        if (error instanceof AppError) {
            throw error;
        }
        throw new AppError("auth invalid", 401, "auth");
    }
};

export const authorizeRole = (...allowedRoles) => (req, res, next) => {
    const role = req.userData?.role;
    if (!role || !allowedRoles.includes(role)) {
        throw new AppError("auth invalid", 403, "auth");
    }
    next();
};

export const authAdmin = authorizeRole("admin");