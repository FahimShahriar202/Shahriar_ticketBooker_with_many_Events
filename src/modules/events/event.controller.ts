import type { RequestHandler } from "express";
import { AppError } from "../../utils/AppError";
import { eventService } from "./event.service";


//3rd api, creating event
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

// 4th api, got all events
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

// 5th api, get single event
 const getSingleEvent: RequestHandler = async (req, res, next) => {

    try {
        const id = Number(req.params.id);

        //id jodi number na hoy, 0 or negative hoi, error dibe
        if (isNaN(id) || !Number.isInteger(id) || id <= 0) {
            throw new AppError(400, "Invalid event ID");
        }

        const result = await eventService.getSingleEvent(id);

        res.status(200).json({
            success: true,
            message: "Event retrieved successfully",
            data: result
        });
    } catch (error: unknown) {
        next(error);
    }
};

//6th api
const updateEvent: RequestHandler = async (req, res, next) => {

    try {

        const eventId = Number(req.params.id);
        const organizerId = req.user?.id;

        if (
            !Number.isInteger(eventId) ||
            eventId <= 0 ||
            eventId > 2147483647
        ) {
            throw new AppError(400, "Invalid event ID");
        }

        if (typeof organizerId !== "number") {
            throw new AppError(401, "Unauthorized");
        }

        const result = await eventService.updateEvent(
            eventId,
            organizerId,
            req.body ?? {}
        );

        res.status(200).json({
            success: true,
            message: "Event updated successfully",
            data: result
        });

    } catch (error: unknown) {

        next(error);

    }
};



const deleteEvent: RequestHandler = async (req, res, next) => {

    try {

        const eventId = Number(req.params.id);//api/v1/events/5 theke id = 5 ta ber kore anse
        const organizerId = req.user?.id; 

        //ultapalta event id er error
        if (!Number.isInteger(eventId) ||eventId <= 0) {
            throw new AppError(400, "Invalid event ID");
        }

        if (typeof organizerId !== "number") {
            throw new AppError(401, "Unauthorized");
        }

        const result = await eventService.deleteEvent(
            eventId,
            organizerId
        );

        res.status(200).json({
            success: true,
            message: "Event deleted successfully",
            data: result
        });

    } catch (error: unknown) {

        next(error);

    }
};



export const eventController = {
    createEvent, getEvents, getSingleEvent, updateEvent, deleteEvent
};