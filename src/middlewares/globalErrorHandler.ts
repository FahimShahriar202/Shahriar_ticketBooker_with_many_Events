import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/AppError";

export const globalErrorHandler: ErrorRequestHandler = (
    error,
    req,
    res,
    next
) => {

    if (error instanceof AppError) {

        res.status(error.statusCode).json({
            success: false,
            message: error.message
        });

        return;
    }

    // PostgreSQL unique constraint violation
    if (error?.code === "23505") {

        res.status(409).json({
            success: false,
            message: "Email already registered"
        });

        return;
    }

    console.error(error);

    res.status(500).json({
        success: false,
        message: "Internal Server Error"
    });
};