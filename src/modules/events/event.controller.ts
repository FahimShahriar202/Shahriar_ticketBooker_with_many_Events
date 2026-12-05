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


 const getEvents: RequestHandler = async (req, res, next) => {

    try {
        const search = req.query.search;

        if (
            search !== undefined &&
            typeof search !== "string"
        ) {
            throw new AppError(400, "Invalid search parameter");
        }

        
        const result = await eventService.getEvents(search);

        res.status(200).json({
            success: true,
            message: "Events retrieved successfully",
            data: result
        })
        
    } catch(error: unknown) {
        next(error);
    }
};


 export const eventController = {
    createEvent, getEvents
};