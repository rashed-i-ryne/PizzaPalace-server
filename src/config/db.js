import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("MONGODB_URI is missing in environment variables");
}

const client = new MongoClient(uri);
let dbInstance = null;

export const connectDB = async () => {
  if (!dbInstance) {
    await client.connect();
    dbInstance = client.db("myapp_db");
    console.log("Connected to MongoDB");
  }
  return { db: dbInstance, client };
};