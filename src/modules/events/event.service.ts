import { pool } from "../../config/db";
import type { ICreateEventPayload } from "./event.interface";
import { AppError } from "../../utils/AppError";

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

export const eventService = {
    createEvent, getEvents
};
