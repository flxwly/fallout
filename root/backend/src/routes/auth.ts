import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import express from 'express'
import {fetchUserByEmail, getOrCreateUser} from "../controllers/userController.js";
import type {User} from "../models/user.js";
import assert from "node:assert";

const jwtSecret = process.env.JWT_SECRET;
const authRouter = express.Router()

function createSessionToken(user: User) {
    assert(jwtSecret, 'JWT_SECRET is required');
    return jwt.sign(
        {username: user.username, email: user.email},
        jwtSecret,
        {expiresIn: '1h'}
    )
}


authRouter.post('/register', async (req, res) => {
    // Get the user data from the request body
    const {username: username, email: email, password: password} = req.body

    if (await fetchUserByEmail(email)) {
        return res.status(400).json({
            message: 'A User with that Email already exists'
        })
    }

    const hashedPassword = await bcrypt.hash(password, 16)

    try {
        const user = await getOrCreateUser(username, email, hashedPassword)

        return res.status(200).json({
            message: 'User registered successfully',
            token: createSessionToken(user)
        })

    } catch (error: any) {
        console.error(error)
        return res.status(500).json({error: "An internal server error occurred"})
    }

})

authRouter.post('/login', async (req, res) => {

    const {email, password} = req.body

    const user = await fetchUserByEmail(email)

    if (!user) return res.status(500).json({
        message: 'Could not find a user with that email address'
    })

    if (!await bcrypt.compare(password, user.password)) {
        return res.status(401).json({message: 'Invalid credentials'})
    }

    return res.status(200).json({
        token: createSessionToken(user)
    })
})

authRouter.post('/api/logout', async (req, res) => {
    // TODO
    res.status(500).json({message: 'Logging out is not implemented yet'})
})

export default authRouter