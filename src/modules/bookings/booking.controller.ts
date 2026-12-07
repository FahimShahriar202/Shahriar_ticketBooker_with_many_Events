import type { RequestHandler } from "express";
import { bookingService } from "./booking.service";
import {AppError} from "../../utils/AppError";

const createBooking: RequestHandler = async (req, res, next) => {

    try {

        const attendeeId = req.user?.id; //verified id

        if (typeof attendeeId !== "number") {
            throw new AppError(401, "Unauthorized");
        }

        const { event_id, tickets_booked } = req.body ?? {};

        if (!Number.isInteger(event_id) || event_id <= 0) {
            throw new AppError(400, "event_id needs to be a positive integer");
        }

        if (!Number.isInteger(tickets_booked) || tickets_booked <= 0) {
            throw new AppError(400, "tickets_booked needs to be a positive integer");
        }

        const result = await bookingService.createBooking(attendeeId, {
            event_id,
            tickets_booked
        });

        res.status(201).json({
            success: true,
            message: "Tickets booked successfully",
            data: result
        });

    } catch (error: unknown) {

        next(error);

    }
};

//9th api
const getBookings: RequestHandler = async (req, res, next) => {

    try {

        const attendeeId = req.user?.id;

        if (typeof attendeeId !== "number") {
            throw new AppError(401, "Unauthorized");
        }


        const result = await bookingService.getBookings(attendeeId);


        res.status(200).json({
            success: true,
            message: "Bookings retrieved successfully",
            data: result
        });


    } catch (error: unknown) {

        next(error);

    }
};

//10th api
const cancelBooking: RequestHandler = async (req, res, next) => {

    try {

        const bookingId = Number(req.params.id);
        const attendeeId = req.user?.id;

        if (!Number.isInteger(bookingId) || bookingId <= 0) {
            throw new AppError(400, "Invalid booking ID");
        }

        if (typeof attendeeId !== "number") {
            throw new AppError(401, "Unauthorized");
        }

        const result = await bookingService.cancelBooking(
            bookingId,
            attendeeId
        );

        res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            data: result
        });

    } catch (error: unknown) {

        next(error);

    }
};
export const bookingController = { createBooking, getBookings, cancelBooking };




