import config from "../config";
import type { SignOptions } from "jsonwebtoken";
import jwt from "jsonwebtoken";

interface IUserPayload {
    id: number;
    role: "attendee" | "organizer";
}

const generateToken = (payload: IUserPayload) => {

    return jwt.sign(payload, config.jwt_secret as string, {
    expiresIn: config.jwt_expires_in as NonNullable<SignOptions["expiresIn"]>
    });

};

const verifyToken = (token: string) => {

    return jwt.verify(token, config.jwt_secret as string);

};

export const jwtHelpers = {
    generateToken,
    verifyToken
};