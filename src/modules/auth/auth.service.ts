import { pool } from "../../config/db";
import { passwordHelpers } from "../../utils/passwordHelpers";
import type { IUser, ISignupPayload  } from "./auth.interface";
import { AppError } from "../../utils/AppError";
import { jwtHelpers } from "../../utils/jwtHelpers";

const signup = async (payload: ISignupPayload) => {

    const { name, email, password, role = "attendee" } = payload;

  
    if (
        typeof name !== "string" || !name.trim() ||
        typeof email !== "string" || !email.trim() ||
        typeof password !== "string" || !password.trim()
    ) {
        throw new AppError(400, "Name, email and password are required");
    }

    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new AppError(400, "Invalid email address");
    }

    if (role !== "attendee" && role !== "organizer") {
        throw new AppError(400, "Invalid role");
    }

    const existingUser = await pool.query(
        `SELECT id FROM users WHERE email = $1`,
        [email]
    );

    if (existingUser.rows.length > 0) {
        throw new AppError(409, "Email already registered");
    }


    const hashedPassword = await passwordHelpers.hashPassword(password);

   
    const result = await pool.query(
        `INSERT INTO users (name, email, password, role)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, email, role, created_at, updated_at`,
        [name, email, hashedPassword, role]
    );

    return result.rows[0];
};



const login = async (email: string, password: string) => {

   
    if (
        typeof email !== "string" || !email.trim() ||
        typeof password !== "string" || !password.trim()
    ) {
        throw new AppError(400, "Email and password are required");
    }

  
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new AppError(400, "Invalid email address");
    }

    
    const isUserExists = await pool.query<IUser>(
        `SELECT * FROM users WHERE email = $1`,
        [email]
    );

    const user = isUserExists.rows[0];

    if (!user) {
        throw new AppError(401, "Invalid email or password");
    }

   
    const isPasswordValid = await passwordHelpers.compareHash(
        password,
        user.password
    );

    if (!isPasswordValid) {
        throw new AppError(401, "Invalid email or password");
    }

    
    const token = jwtHelpers.generateToken({
        id: user.id,
        role: user.role
    });

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    };
};


export const authService = {
    signup, login
};