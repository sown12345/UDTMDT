import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const { MONGODB_URI } = process.env;

export async function connectDB() {
    if (!MONGODB_URI) {
        throw new Error("Missing MONGODB_URI in .env");
    }

    mongoose.set("strictQuery", true);

    mongoose.connection.on("connected", () => {
        console.log(" MongoDB connected:", mongoose.connection.name);
    });
    mongoose.connection.on("error", (err) => {
        console.error("MongoDB connection error:", err?.message || err);
    });
    mongoose.connection.on("disconnected", () => {
        console.warn("MongoDB disconnected");
    });

    await mongoose.connect(MONGODB_URI);
    return mongoose.connection;
}

export async function disconnectDB() {
    await mongoose.disconnect();
}

export function getMongoState() {
    return mongoose.connection.readyState;
}
