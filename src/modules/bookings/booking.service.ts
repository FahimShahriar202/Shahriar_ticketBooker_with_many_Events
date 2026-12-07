import { pool } from "../../config/db";
import {AppError} from "../../utils/AppError";
import type { IBookingPayload } from "./booking.interface";


const createBooking = async (attendeeId: number, payload: IBookingPayload) => {

    const { event_id, tickets_booked } = payload;


    const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [event_id]);


    // i
    if (eventResult.rows.length === 0) {
        throw new AppError(404, "Event not found");
    }


    // ii
    const event = eventResult.rows[0];

    if (Number(event.organizer_id) === attendeeId) {
        throw new AppError(403, "Forbidden. Organizers cannot book their own events");
    }


    // iii
    if (new Date(event.date).getTime() < Date.now()) {
        throw new AppError(400, "Bad Request. This event has already passed");
    }


    // iv
    if (event.available_seats < tickets_booked) {
        throw new AppError(400, "Insufficient available seats for this event");
    }


    // v
    const totalPrice = (Number(event.price) * tickets_booked);

    // vi
    const updateSeats = await pool.query(
    `UPDATE events
     SET available_seats = available_seats - $1, updated_at = NOW()
     WHERE id = $2`,
    [tickets_booked, event_id]
);

    if (updateSeats.rowCount === 0) {
        throw new AppError(400, "Insufficient available seats for this event");
    }

    
    const bookingRes = await pool.query(
        `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [event_id, attendeeId, tickets_booked, totalPrice]
    );

    return bookingRes.rows[0];
};

// 9th api
//getBookings-> attendeeId (from token) lagbe
const getBookings = async (attendeeId: number) => {

    const result = await pool.query(
        `SELECT
            bookings.id,
            bookings.tickets_booked,
            bookings.total_price,
            bookings.status,
            bookings.created_at,
            events.id AS event_id,
            events.title,
            events.date,
            events.location
         FROM bookings
         JOIN events ON bookings.event_id = events.id
         WHERE bookings.attendee_id = $1
         ORDER BY bookings.created_at DESC`,
        [attendeeId]
    );

    const bookings = result.rows.map((booking) => {

        return {
            id: booking.id,

            event: {
                id: booking.event_id,
                title: booking.title,
                date: booking.date,
                location: booking.location
            },

            tickets_booked: booking.tickets_booked,
            total_price: booking.total_price,
            status: booking.status,
            created_at: booking.created_at
        };

    });

    return bookings;
}

//10th api

const cancelBooking = async (bookingId: number, attendeeId: number) => {


    const bookingResult = await pool.query(`SELECT * FROM bookings WHERE id = $1`, [bookingId]);

    if (bookingResult.rows.length === 0) {
        throw new AppError(404, "Booking not found");
    }

    const booking = bookingResult.rows[0];


    if (Number(booking.attendee_id) !== Number(attendeeId)) {
        throw new AppError(403, "Forbidden: This booking belongs to another user");
    }


    if (booking.status === "cancelled") {
        throw new AppError(409, "Booking is already cancelled");
    }


    const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [booking.event_id]);

    const event = eventResult.rows[0];

    if (new Date(event.date).getTime() < Date.now()) {
        throw new AppError(400, "Cannot cancel a booking after the event has started");
    }


    const updatedBooking = await pool.query(
        `UPDATE bookings SET status = 'cancelled', updated_at = NOW() WHERE id = $1 RETURNING *`,
        [bookingId]
    );


    await pool.query(
        `UPDATE events SET available_seats = available_seats + $1, updated_at = NOW() WHERE id = $2`,
        [booking.tickets_booked, booking.event_id]
    );

    return updatedBooking.rows[0];
};

export const bookingService = { createBooking, getBookings, cancelBooking };



