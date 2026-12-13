import dotenv from "dotenv";

dotenv.config();

const parsedSaltRounds = Number(process.env.SALT_ROUNDS);

export const env = {
    PORT: process.env.PORT ?? 4000,
    MONGO_URI: process.env.MONGO_URI ?? "mongodb://localhost:27017/test",
    SALT_ROUNDS: Number.isFinite(parsedSaltRounds) && parsedSaltRounds > 0 ? parsedSaltRounds : 8,
    JWT_SECRET: process.env.JWT_SECRET ?? "secret",
};