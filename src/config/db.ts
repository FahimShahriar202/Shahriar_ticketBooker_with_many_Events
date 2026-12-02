import pg from "pg";
import config from ".";

const { Pool } = pg;

if (!config.connection_string) {
    throw new Error("DATABASE_URL is missing");
}

export const pool = new Pool({
    connectionString: config.connection_string
});