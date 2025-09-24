import express from 'express'
import cors from "cors"
import authRouter from './routes/auth.js'
import statsRouter from "./routes/stats.js";

// --- Server Setup ---

const app = express()

// --- Middleware ---

app.use(cors())
app.use(express.json())

// --- Routes ---

app.use('/auth', authRouter);
app.use('/stats', statsRouter)


// --- Server ---

export default app;
