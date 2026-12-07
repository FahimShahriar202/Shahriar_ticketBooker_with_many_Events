import { pool } from "../../config/db";
import type { ICreateEventPayload, IUpdateEventPayload } from "./event.interface";
import { AppError } from "../../utils/AppError";


//3rd api, creating event
const createEvent = async (
    payload: ICreateEventPayload,
    organizer_id: number
) => {

    const {
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price
    } = payload;

    // string fields ok kina check
    if (
        typeof title !== "string" || !title.trim() ||
        typeof description !== "string" || !description.trim() ||
        typeof category !== "string" || !category.trim() ||
        typeof location !== "string" || !location.trim()
    ) {
        throw new AppError(400, "All event fields are required");
    }

    //  date ok kina check
    if (
        typeof date !== "string" ||
        !date.trim() ||
        Number.isNaN(Date.parse(date))
    ) {
        throw new AppError(400, "Invalid event date");
    }

    // total seats ok kina check
    if (
        typeof total_seats !== "number" ||
        !Number.isInteger(total_seats) ||
        total_seats <= 0
    ) {
        throw new AppError(400, "Total seats must be a positive integer");
    }

    // price ok kina check
    if (
        typeof price !== "number" ||
        !Number.isFinite(price) ||
        price < 0
    ) {
        throw new AppError(400, "Price must be 0 or greater");
    }

    // Initially all seats are available
    const available_seats = total_seats;

    const result = await pool.query(
        `INSERT INTO events
        (
            title, description, category, date,
            location, total_seats, available_seats,
            price, organizer_id
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *`,
        [
            title,
            description,
            category,
            date,
            location,
            total_seats,
            available_seats,
            price,
            organizer_id
        ]
    );

    return result.rows[0];
};



//4th api, got all events
const getEvents = async (search?: string) => {

    // search er value(title/desc) thakle
    if (search) {

        const result = await pool.query(
            `SELECT * FROM events
             WHERE title ILIKE $1 OR description ILIKE $1
             ORDER BY created_at DESC`,
            [`%${search}%`]
        );

        return result.rows;
    }

    // kisu search na dile shob e return 
    const result = await pool.query(
        `SELECT * FROM events
         ORDER BY created_at DESC`
    );

    return result.rows;
};


//5th api, get 1 event
const getSingleEvent = async(id:number) => {
    const result = await pool.query(`SELECT events.*, users.name, users.email 
    FROM events
    INNER JOIN users ON events.organizer_id = users.id
    WHERE events.id = $1`, [id]); 

    const event = result.rows[0];

    //event na paile error 
    if (!event) {
        throw new AppError(404, "Event not found");
    }

    const {
        name, email, created_at, updated_at,
        ...eventData
    } = event;

    return {
        ...eventData,
        organizer: {
            id: event.organizer_id,
            name: name,
            email: email
        },
        created_at,
        updated_at
};


}

//6th api, update event
const updateEvent = async (
    eventId: number,
    organizerId: number,
    payload: IUpdateEventPayload
) => {


    const eventResult = await pool.query(
        `SELECT * FROM events WHERE id = $1`,
        [eventId]
    );

    const event = eventResult.rows[0];

    if (!event) {
        throw new AppError(404, "Event not found");
    }

   
    if (event.organizer_id !== organizerId) {
        throw new AppError(403, "Forbidden");
    }


    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        throw new AppError(400, "Invalid request body");
    }

    const {
        title, description, category, date,location, total_seats, price
    } = payload;


    if (title !== undefined &&
        (typeof title !== "string" || !title.trim())) {
        throw new AppError(400, "Invalid title");
    }

    if (description !== undefined &&
        (typeof description !== "string" || !description.trim())) {
        throw new AppError(400, "Invalid description");
    }

    if (category !== undefined &&
        (typeof category !== "string" || !category.trim())) {
        throw new AppError(400, "Invalid category");
    }

    if (date !== undefined &&
        (typeof date !== "string" || Number.isNaN(Date.parse(date)))) {
        throw new AppError(400, "Invalid date");
    }

    if (location !== undefined &&
        (typeof location !== "string" || !location.trim())) {
        throw new AppError(400, "Invalid location");
    }

    if (total_seats !== undefined &&
        (!Number.isInteger(total_seats) ||
         total_seats <= 0 ||
         total_seats > 2147483647)) {
        throw new AppError(400, "Invalid total seats");
    }

    if (price !== undefined &&
        (typeof price !== "number" ||
         !Number.isFinite(price) ||
         price < 0)) {
        throw new AppError(400, "Invalid price");
    }


    const fields: string[] = [];
    const values: (string | number)[] = [];

    if (title !== undefined) {
        values.push(title);
        fields.push(`title = $${values.length}`);
    }

    if (description !== undefined) {
        values.push(description);
        fields.push(`description = $${values.length}`);
    }

    if (category !== undefined) {
        values.push(category);
        fields.push(`category = $${values.length}`);
    }

    if (date !== undefined) {
        values.push(date);
        fields.push(`date = $${values.length}`);
    }

    if (location !== undefined) {
        values.push(location);
        fields.push(`location = $${values.length}`);
    }

    if (price !== undefined) {
        values.push(price);
        fields.push(`price = $${values.length}`);
    }


    if (total_seats !== undefined) {

        const bookingResult = await pool.query(
            `SELECT SUM(tickets_booked) AS sold
             FROM bookings
             WHERE event_id = $1
             AND status = 'confirmed'`,
            [eventId]
        );

        const sold = Number(
            bookingResult.rows[0].sold ?? 0
        );

        const available_seats = total_seats - sold;

        if (available_seats < 0) {
            throw new AppError(
                400,
                "Total seats cannot be lower than tickets already sold"
            );
        }

        values.push(total_seats);
        fields.push(`total_seats = $${values.length}`);

        values.push(available_seats);
        fields.push(`available_seats = $${values.length}`);
    }

  
    if (fields.length === 0) {
        throw new AppError(
            400,
            "At least one updatable field is required"
        );
    }

   
    fields.push("updated_at = NOW()");


    values.push(eventId);

  
    const result = await pool.query(
        `UPDATE events
         SET ${fields.join(", ")}
         WHERE id = $${values.length}
         RETURNING *`,
        values
    );

    if (!result.rows[0]) {
        throw new AppError(404, "Event not found");
    }

    return result.rows[0];
};


//7th api, delete event
const deleteEvent = async (eventId: number, organizerId: number) => {
    const eventRes = await pool.query(`SELECT * FROM events WHERE id = $1`,[eventId]);
    
    const event = eventRes.rows[0];

    if (!event) {
        throw new AppError(404, "Event not found");
    };


    if (event.organizer_id !== organizerId) {
    throw new AppError(403, "Forbidden request: You are not the organizer of this event");
    }

    const bookingRes = await pool.query(
        `SELECT id FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
        [eventId]
    );

    if (bookingRes.rows.length > 0) {
        throw new AppError(
            400,
            "Cannot delete event with confirmed bookings"
        );
    }

    const result = await pool.query(
    `DELETE FROM events
        WHERE id = $1
        RETURNING id`,
    [eventId]
    );

    if (!result.rows[0]) {
        throw new AppError(404, "Event not found");
    }

    return null;




};

export const eventService = {
    createEvent, getEvents, getSingleEvent,updateEvent, deleteEvent
};
