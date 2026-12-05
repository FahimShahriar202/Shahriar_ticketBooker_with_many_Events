export interface ISignupPayload {
    name: string;
    email: string;
    password: string;
    role?: "attendee" | "organizer";
}

export interface IUser {
    id: number;
    name: string;
    email: string;
    password: string;
    role: "attendee" | "organizer";
}