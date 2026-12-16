import * as dotenv from "dotenv";
dotenv.config();
import type { Config } from "drizzle-kit";

const { DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, DB_PORT } = process.env;

export default {
  schema: "./schema/*.ts",
  out: "./migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: `postgresql://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}`,
  },
  migrations: {
    table: "__drizzle_migrations",
    schema: "public",
  },

} satisfies Config;