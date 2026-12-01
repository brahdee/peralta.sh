import { Pool } from "pg";
import { META_DB_URL } from "$app/env/private";

export const db = new Pool({
    connectionString: META_DB_URL,
    max: 5
});