import type { RequestHandler } from "express";
import { authService } from "./auth.service";

const signup: RequestHandler = async (req, res, next) => {

    try {

        const result = await authService.signup(req.body);

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: result
        });

    } catch (error: unknown) {

        next(error);

    }
};

export const authController = {
    signup
};