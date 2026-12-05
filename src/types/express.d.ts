import type { JwtPayload } from "jsonwebtoken";

interface IUserPayload extends JwtPayload {
    id: number;
    role: "attendee" | "organizer";
}

declare global {
    namespace Express {
        interface Request {
            user?: IUserPayload;
        }
    }
}

export {};