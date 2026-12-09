//lib: MongoDB bağlantısı ve yardımcı fonksiyonları tutar.
import mongoose from "mongoose";
import dns from 'node:dns'

dns.setServers(['1.1.1.1'])

const MONGODB_URI = process.env.MONGODB_URI;

if(!MONGODB_URI) {
    throw new Error('Please define MONGODB_URI in .env.local file');
}

type MongooseCache = {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
}

declare global {
    var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = 
globalThis.mongooseCache ?? 
(globalThis.mongooseCache = {
    conn: null,
    promise: null,
})

const connectDB = async ()=> {
    if(cached.conn) {
        cached.conn
    }

    if(!cached.promise) {
        cached.promise = mongoose.connect(MONGODB_URI)
    }

    try {
        cached.conn = await cached.promise
    } catch (error) {
        cached.promise = null;
        throw error
    }

    console.log('✅ MongoDB connected successfully!');

    return cached.conn;
}

export default connectDB;