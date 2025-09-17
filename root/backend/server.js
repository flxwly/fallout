'use strict'

import express from 'express'
import cors from 'cors'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { Pool } from 'pg'
import dotenv from 'dotenv'

dotenv.config()

// --- Server Setup ---

const server = express()
const port = 3000
const jwtSecret = process.env.JWT_SECRET;


// --- Database Connection ---

const pool = new Pool({
    connectionString: process.env.POSTGRES_URL,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    host: process.env.POSTGRES_HOST,
    database: process.env.POSTGRES_DATABASE,
    port: 5432,
})

// --- Middleware ---

server.use(cors())
server.use(express.json())

// --- Authentication Routes ---

server.post('/api/register', async (req, res) => {
    try {
        const {username: name, email: mail, password} = req.body

        console.log(await pool.query('SELECT users.username FROM users WHERE username = $1', [name]))

        const result = await pool.query(`SELECT users.username, users.email FROM users WHERE username = $1 OR email = $2`, [name, mail]);

        for (let i = 0; i < result.rowCount; i++) {
            if (result.rows[i].username === name) {
                return res.status(400).json({message: 'Username already exists'})
            } else if (result.rows[i].email === mail) {
                return res.status(400).json({message: 'Email already exists'})
            }
        }

        const hashedPassword = await bcrypt.hash(password, 16)

        const inserted = await pool.query(`INSERT INTO users (username, email, password) VALUES ($1, $2, $3)`, [name, mail, hashedPassword]);
        console.log(inserted)
        if (inserted.rowCount !== 1) return res.status(500).json({message: 'Error registering user'})
        res.status(201).json({message: 'User registered successfully'})
    } catch (error) {
        res.status(500).json({message: 'Error registering user'})
    }
})

server.post('/api/login', async (req, res) => {
    try {
        const {username, password} = req.body

        const {err, result} = await pool.query(`SELECT users.username, users.password FROM users WHERE username = ${username} OR email = ${username}`);
        if (err) return res.status(500).json({message: 'Error logging in'})
        if (result.rowCount !== 0) return res.status(401).json({message: 'Invalid credentials'})

        if (await bcrypt.compare(password, result.rows[0].password)) res.status(401).json({message: 'Invalid credentials'})

        const token = jwt.sign(
            {username: result.rows[0].username},
            jwtSecret,
            {expiresIn: '1h'}
        )

        res.json({token})
    } catch (error) {
        res.status(500).json({message: 'Error logging in'})
    }
})

// --- Routes ---

server.get('/api/message', (req, res) => {
    res.json({message: 'Hello from the backend!'})
})


// --- Server ---

server.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`)
})
