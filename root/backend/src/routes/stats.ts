import express from "express";
import {createStats, fetchStats} from "../controllers/statsController.js";
import type {Stats} from "../models/stats.js";
import {InvalidUUIDError, NotFoundError, UserNotFoundError} from "../utils/error.js";


const statsRouter = express.Router()


statsRouter.get('/', async (req, res) => {
    const {userId: userId} = req.body

    try {
        // TODO: This can lead to a race condition if there are two requests and both fail the fetch
        //  so there will be to create calls for the same userId. Technically one should fail but I am
        //  not sure how safe this is and it seems like bad practice
        const stats = await fetchStats(userId) || await createStats(userId);

        return res.status(200).json({
            userId: userId,
            health: stats.health,
            dose_msv: stats.dose_msv,
            knowledge_points: stats.knowledge_points,
        })
    } catch (error) {

        console.error(error)
        if (error instanceof InvalidUUIDError) {
            return res.status(500).json({error: "Invalid UUID"})
        } else if (error instanceof UserNotFoundError) {
            return res.status(500).json({error: "The UUID does not exist"})
        }

        return res.status(500).json({error: "An internal server error occurred"})
    }
})



export default statsRouter