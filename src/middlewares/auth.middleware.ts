import type { RequestHandler } from "express";
import { jwtHelpers } from "../utils/jwtHelpers";
import { AppError } from "../utils/AppError";


// Authentication
const verifyToken: RequestHandler = (req, res, next) => {

    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return next(new AppError(401, "Access denied. Token not found"));
    }

    // Support both Bearer token and raw token
    const token = authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : authHeader.trim();

    try {

        const decoded = jwtHelpers.verifyToken(token);

        // Validate decoded JWT payload
        if (
            typeof decoded === "string" ||
            typeof decoded.id !== "number" ||
            !Number.isInteger(decoded.id) ||
            decoded.id <= 0 ||
            (decoded.role !== "attendee" &&
             decoded.role !== "organizer")
        ) {
            throw new AppError(401, "Invalid token");
        }

        req.user = {
            ...decoded,
            id: decoded.id,
            role: decoded.role
        };

        next();

    } catch (error) {

        next(new AppError(401, "Invalid or expired token"));

    }
};


// Authorization
const authorizedRoles = (
    ...roles: ("attendee" | "organizer")[]
): RequestHandler => {

    return (req, res, next) => {

        if (!req.user) {
            return next(new AppError(401, "Unauthorized"));
        }

        if (!roles.includes(req.user.role)) {
            return next(new AppError(403, "Forbidden"));
        }

        next();
    };
};


export const authMiddleware = {
    verifyToken,
    authorizedRoles
};