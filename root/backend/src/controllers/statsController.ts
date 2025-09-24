import {type Stats} from "../models/stats.js";
import {pool} from "../db/pool.js";
import {CantCreateResourceError, UserNotFoundError} from "../utils/error.js";
import {fetchUserById} from "./userController.js";

export async function fetchStats(userId: string): Promise<Stats | undefined> {

    const user = await fetchUserById(userId);
    if (!user) {
        throw new UserNotFoundError();
    }

    const result = await pool.query(`SELECT *
                                     FROM user_stats
                                     WHERE user_id = $1`, [userId]);

    if (result.rowCount === 0) {
        return undefined;
    }

    return {
        health: result.rows[0].health,
        knowledge_points: result.rows[0].knowledge_points,
        dose_msv: result.rows[0].dose_msv
    };
}

export async function createStats(userId: string, stats: Stats | undefined = undefined): Promise<Stats> {

    const user = await fetchUserById(userId);
    if (!user) {
        throw new UserNotFoundError();
    }

    const result = await pool.query(`
        INSERT INTO user_stats (user_id, health, dose_msv, knowledge_points)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (user_id) DO NOTHING
        RETURNING *`, [userId, stats?.health || 0, stats?.knowledge_points || 0, stats?.dose_msv || 0]);

    if (result.rows.length === 0) {
        throw new CantCreateResourceError(`Could not create stats for user ${userId}`);
    }

    return {
        health: result.rows[0].health,
        knowledge_points: result.rows[0].knowledge_points,
        dose_msv: result.rows[0].dose_msv
    }
}