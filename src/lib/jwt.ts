import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined");
}

const jwtSecret: string = JWT_SECRET;

export type JwtPayload = {
    userId: number;
};

export function signToken(payload: JwtPayload): string {
    return jwt.sign(payload,jwtSecret, {
        expiresIn: "7d",
    });
}

export function verifyToken(token: string): JwtPayload {
    return jwt.verify(token, jwtSecret) as JwtPayload;
}
