import { Router } from "express";
import bcrypt from "bcryptjs";
import {prisma} from "../lib/prisma";
import { signToken } from "../lib/jwt";
import { requireAuth } from "../middleware/requireAuth";

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
    const {name, email, password} = req.body;

    if (typeof name !== "string" || name.length === 0) {
        return res.status(400).json({error: "name is required"});
    }

    if (typeof email !== "string" || email.length === 0) {
        return res.status(400).json({error: "email is required"});
    }

    if (typeof password !== "string" || password.length < 8) {
        return res.status(400).json({error: "password must be at least 8 characters"});
    }

    const existingUser = await prisma.user.findUnique({
        where: {
            email,
        },
    });

    if (existingUser) {
        return res.status(409).json({error: "email already exists"});
    }

    const passwordHash = await bcrypt.hash(password,10);
    
    const user = await prisma.user.create({
        data: {
            name,
            email,
            passwordHash,
        },
        select: {
            id: true,
            name: true,
            email: true,
        },
    });

    const token = signToken({
        userId: user.id,
    });

    return res.status(201).json({
        user,
        token,
    });
});

authRouter.post("/login", async (req,res) => {
    const {email, password} = req.body;

    if (typeof email !== "string" || email.length === 0) {
        return res.status(400).json({error:"email is required"});
    }

    if (typeof password !== "string" || password.length === 0) {
        return res.status(400).json({error:"password is required"});
    }

    const user = await prisma.user.findUnique({
        where: {
            email,
        },
    });

    if (!user) {
        return res.status(401).json({error: "invalid email or password"});
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);

    if (!isValidPassword) {
        return res.status(401).json({error: "invalid email or password"});
    }

    const token = signToken({
        userId: user.id,
    });

    return res.json({
        user: {
            id:user.id,
            name:user.name,
            email:user.email,
        },
        token,
    });
});

authRouter.get("/me",requireAuth,async (req,res) => {
    return res.json({
        user:req.user,
    });
});