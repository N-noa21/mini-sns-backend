import type { NextFunction,Request,Response } from "express";
import {prisma} from "../lib/prisma";
import { verifyToken } from "../lib/jwt";

export async function requireAuth(req: Request,res: Response,next: NextFunction) {
    const authorization = req.headers.authorization;

    if (!authorization) {
        return res.status(401).json({error: "authorization header is required"});
    }

    const [type, token] = authorization.split(" ");

    if (type !== "Bearer" || !token) {
        return res.status(401).json({error: "invalid authorization header"});
    }

    try {
        const payload = verifyToken(token);

        const user = await prisma.user.findUnique({
            where: {
                id: payload.userId,
            },
            select: {
                id: true,
                name: true,
                email: true,
            },
        });

        if (!user) {
            return res.status(401).json({error:"invalid token"});
        }

        req.user = user;

        return next();
    } catch {
        return res.status(401).json({error:"invalid token"});
    }
}