import type { RequestHandler } from "express";
import { AppError } from "../../utils/AppError";
import { eventService } from "./event.service";



const createEvent: RequestHandler
 = async (req, res, next) => {

    try {
        const organizer_id = req.user?.id;

        if( typeof organizer_id !== "number" || !Number.isInteger(organizer_id) || organizer_id <= 0 ) {
            throw new AppError(401, "Unauthorized");
        }

        const result = await eventService.createEvent(
        req.body ?? {},
        organizer_id
        );

        res.status(201).json({
            success: true,
            message: "Event created successfully",
            data: result
        });
    }

     catch (error: unknown) {

        next(error);

    }
 };


 export const eventController = {
    createEvent
};