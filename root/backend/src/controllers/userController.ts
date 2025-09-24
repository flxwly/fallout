import {type User} from "../models/user.js";
import {pool} from "../db/pool.js";
import {InvalidUUIDError, NotFoundError} from "../utils/error.js";
import isValidUUID from "../utils/uuidValidator.js";

export async function fetchUserByEmail(email: string): Promise<User | undefined> {

    const result = await pool.query(`SELECT *
                                     FROM users
                                     WHERE email = $1`, [email]);

    if (result.rows.length === 0) {
        return undefined;
    }

    return {
        uuid: result.rows[0].id,
        username: result.rows[0].username,
        email: result.rows[0].email,
        password: result.rows[0].password
    };
}

export async function fetchUserById(id: string): Promise<User | undefined> {

    if (!isValidUUID(id)) {
        throw new InvalidUUIDError("Invalid UUID");
    }

    const result = await pool.query(`SELECT *
                                     FROM users
                                     WHERE id = $1`, [id]);

    if (result.rows.length === 0) {
        return undefined;
    }

    return {
        uuid: result.rows[0].id,
        username: result.rows[0].username,
        email: result.rows[0].email,
        password: result.rows[0].password
    };
}

export async function getOrCreateUser(
    username: string,
    email: string,
    hashedPassword: string
): Promise<User> {

    const result = await pool.query(`
        INSERT INTO users (username, email, password)
        VALUES ($1, $2, $3)
        ON CONFLICT DO NOTHING
        RETURNING *`, [username, email, hashedPassword]);

    if (result.rows.length === 0) {
        throw new NotFoundError(`Could not create user ${username}`);
    }

    return {
        uuid: result.rows[0].id,
        username: result.rows[0].username,
        email: result.rows[0].email,
        password: result.rows[0].password
    };
}