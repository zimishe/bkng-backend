import { Sequelize } from "sequelize";

const isProduction = process.env.NODE_ENV === "production";
const url = process.env.DATABASE_URL;
const ca = process.env.DB_CA_CERT;

if (!url) {
  throw new Error("DATABASE_URL must be set");
}

if (isProduction && !ca) {
  throw new Error("DB_CA_CERT must be set in production");
}

if (!isProduction && url.includes("supabase.")) {
  console.warn(
    "WARNING: running a non-production environment against a Supabase database.",
  );
}

export const sequelize = new Sequelize(url, {
  dialect: "postgres",
  // TLS with certificate verification whenever a CA is provided; local DBs skip it.
  dialectOptions: ca ? { ssl: { ca, rejectUnauthorized: true } } : {},
});
