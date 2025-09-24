import { Pool } from "pg";
import assert from "node:assert";
import dotenv from 'dotenv';

dotenv.config()

const url = process.env.POSTGRES_URL;
const user = process.env.POSTGRES_USER;
const password = process.env.POSTGRES_PASSWORD;
const host = process.env.POSTGRES_HOST;
const port = process.env.POSTGRES_PORT;
const database = process.env.POSTGRES_DATABASE;


function createPool() {

    assert(url, "DB URL should be defined");
    assert(user, "DB User should be defined");
    assert(password, "DB Password should be defined");
    assert(host, "DB Host should be defined");
    assert(port, "DB Port should be defined");
    assert(database, "DB Database should be defined");

    return new Pool({
        connectionString: url,
        user: user,
        password: password,
        host: host,
        database: database,
        port: Number(port),
    })
}

export const pool = createPool()